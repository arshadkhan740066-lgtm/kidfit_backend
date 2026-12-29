import {
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Post,
  Query,
} from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  Account,
  AccountTransaction,
  Expense,
  ExpenseCategory,
  Payment,
  Purchase,
  Sale,
} from '../../database/entities';
import {
  AccountType,
  PaymentStatus,
  SaleStatus,
  TransactionType,
} from '../../common/enums';
import {
  generateDocNumber,
  PaginationQueryDto,
  roundMoney,
  toMoneyString,
} from '../../common/helpers';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import {
  AuthUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.module';

export class CreateAccountDto {
  @IsString() name: string;
  @IsEnum(AccountType) type: AccountType;
  @IsOptional() @IsString() accountNumber?: string;
  @IsOptional() @IsString() bankName?: string;
  @IsOptional() @Type(() => Number) @IsNumber() balance?: number;
}

export class CreateExpenseCategoryDto {
  @IsString() name: string;
  @IsOptional() @IsString() description?: string;
}

export class CreateExpenseDto {
  @IsUUID() categoryId: string;
  @IsUUID() accountId: string;
  @Type(() => Number) @IsNumber() @Min(0.01) amount: number;
  @IsOptional() @IsString() expenseDate?: string;
  @IsOptional() @IsString() payee?: string;
  @IsOptional() @IsString() reference?: string;
  @IsOptional() @IsString() notes?: string;
}

@Injectable()
export class FinanceService {
  constructor(
    @InjectRepository(Account) private readonly accRepo: Repository<Account>,
    @InjectRepository(ExpenseCategory)
    private readonly expCatRepo: Repository<ExpenseCategory>,
    @InjectRepository(Expense) private readonly expRepo: Repository<Expense>,
    @InjectRepository(Payment) private readonly payRepo: Repository<Payment>,
    @InjectRepository(AccountTransaction)
    private readonly txRepo: Repository<AccountTransaction>,
    @InjectRepository(Sale) private readonly saleRepo: Repository<Sale>,
    @InjectRepository(Purchase)
    private readonly purchaseRepo: Repository<Purchase>,
    private readonly dataSource: DataSource,
    private readonly audit: AuditService,
  ) {}

  listAccounts() {
    return this.accRepo.find({ order: { name: 'ASC' } });
  }

  async createAccount(dto: CreateAccountDto, actor: AuthUser) {
    const saved = await this.accRepo.save(
      this.accRepo.create({
        name: dto.name.trim(),
        type: dto.type,
        accountNumber: dto.accountNumber || null,
        bankName: dto.bankName || null,
        balance: toMoneyString(dto.balance ?? 0),
      }),
    );
    await this.audit.log({
      actor,
      action: 'CREATE',
      entity: 'Account',
      entityId: saved.id,
      metadata: { name: saved.name },
    });
    return saved;
  }

  listExpenseCategories() {
    return this.expCatRepo.find({ order: { name: 'ASC' } });
  }

  createExpenseCategory(dto: CreateExpenseCategoryDto) {
    return this.expCatRepo.save(
      this.expCatRepo.create({
        name: dto.name.trim(),
        description: dto.description || null,
      }),
    );
  }

  async listExpenses(query: PaginationQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const qb = this.expRepo
      .createQueryBuilder('e')
      .leftJoinAndSelect('e.category', 'category')
      .leftJoinAndSelect('e.account', 'account');
    if (query.search) {
      const s = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(e.expenseNumber) LIKE :s OR LOWER(COALESCE(e.payee, \'\')) LIKE :s OR LOWER(category.name) LIKE :s)',
        { s },
      );
    }
    qb.orderBy('e.expenseDate', 'DESC').addOrderBy('e.createdAt', 'DESC');
    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async createExpense(dto: CreateExpenseDto, actor: AuthUser) {
    return this.dataSource.transaction(async (manager) => {
      const account = await manager
        .getRepository(Account)
        .createQueryBuilder('a')
        .setLock('pessimistic_write')
        .where('a.id = :id', { id: dto.accountId })
        .getOne();
      if (!account) throw new NotFoundException('Account not found');

      const count = await manager.getRepository(Expense).count();
      const expense = await manager.getRepository(Expense).save(
        manager.getRepository(Expense).create({
          expenseNumber: generateDocNumber('EXP', count + 1),
          categoryId: dto.categoryId,
          accountId: account.id,
          amount: toMoneyString(dto.amount),
          expenseDate: dto.expenseDate || new Date().toISOString().slice(0, 10),
          payee: dto.payee || null,
          reference: dto.reference || null,
          notes: dto.notes || null,
          createdById: actor.id,
        }),
      );

      const newBal = roundMoney(parseFloat(account.balance) - dto.amount);
      account.balance = toMoneyString(newBal);
      await manager.getRepository(Account).save(account);

      await manager.getRepository(AccountTransaction).save(
        manager.getRepository(AccountTransaction).create({
          accountId: account.id,
          type: TransactionType.EXPENSE,
          amount: toMoneyString(-dto.amount),
          balanceAfter: toMoneyString(newBal),
          sourceType: 'EXPENSE',
          sourceId: expense.id,
          description: `Expense ${expense.expenseNumber}${dto.payee ? ` - ${dto.payee}` : ''}`,
          actorId: actor.id,
        }),
      );

      await this.audit.log(
        {
          actor,
          action: 'CREATE_EXPENSE',
          entity: 'Expense',
          entityId: expense.id,
          metadata: { expenseNumber: expense.expenseNumber, amount: dto.amount },
        },
        manager,
      );
      return expense;
    });
  }

  async listPayments(query: PaginationQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const [items, total] = await this.payRepo.findAndCount({
      relations: ['account'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async listTransactions(query: PaginationQueryDto & { accountId?: string }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 30;
    const qb = this.txRepo
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.account', 'account')
      .leftJoinAndSelect('t.actor', 'actor');
    if (query.accountId) {
      qb.andWhere('t.accountId = :aid', { aid: query.accountId });
    }
    qb.orderBy('t.createdAt', 'DESC');
    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getOverview() {
    const accounts = await this.accRepo.find();
    const totalBalance = roundMoney(
      accounts.reduce((s, a) => s + parseFloat(a.balance), 0),
    );
    const sales = await this.saleRepo.find();
    const totalIncome = roundMoney(
      sales
        .filter((s) => s.status !== SaleStatus.CANCELLED)
        .reduce((sum, s) => sum + parseFloat(s.paidAmount), 0),
    );
    const totalReceivables = roundMoney(
      sales
        .filter(
          (s) =>
            s.status !== SaleStatus.CANCELLED &&
            s.paymentStatus !== PaymentStatus.PAID,
        )
        .reduce(
          (sum, s) =>
            sum + (parseFloat(s.totalAmount) - parseFloat(s.paidAmount)),
          0,
        ),
    );
    const purchases = await this.purchaseRepo.find();
    const totalPayables = roundMoney(
      purchases
        .filter((p) => p.paymentStatus !== PaymentStatus.PAID)
        .reduce(
          (sum, p) =>
            sum + (parseFloat(p.totalAmount) - parseFloat(p.paidAmount)),
          0,
        ),
    );
    const expenses = await this.expRepo.find();
    const totalExpenses = roundMoney(
      expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0),
    );

    const txs = await this.txRepo.find({
      order: { createdAt: 'ASC' },
      take: 500,
    });
    const monthlyMap = new Map<string, { month: string; income: number; expense: number }>();
    for (const t of txs) {
      const m = t.createdAt.toISOString().slice(0, 7);
      const entry = monthlyMap.get(m) ?? { month: m, income: 0, expense: 0 };
      const amt = parseFloat(t.amount);
      if (amt >= 0) entry.income = roundMoney(entry.income + amt);
      else entry.expense = roundMoney(entry.expense + Math.abs(amt));
      monthlyMap.set(m, entry);
    }

    return {
      totalIncome,
      totalExpenses,
      totalBalance,
      totalReceivables,
      totalPayables,
      accounts,
      monthlySeries: Array.from(monthlyMap.values()),
    };
  }

  async getReceivables() {
    const sales = await this.saleRepo.find({
      where: [
        { paymentStatus: PaymentStatus.UNPAID },
        { paymentStatus: PaymentStatus.PARTIAL },
      ],
      relations: ['customer'],
      order: { createdAt: 'DESC' },
    });
    return sales
      .filter((s) => s.status !== SaleStatus.CANCELLED)
      .map((s) => ({
        ...s,
        balanceDue: roundMoney(
          parseFloat(s.totalAmount) - parseFloat(s.paidAmount),
        ),
      }));
  }

  async getPayables() {
    const purchases = await this.purchaseRepo.find({
      where: [
        { paymentStatus: PaymentStatus.UNPAID },
        { paymentStatus: PaymentStatus.PARTIAL },
      ],
      relations: ['supplier'],
      order: { createdAt: 'DESC' },
    });
    return purchases.map((p) => ({
      ...p,
      balanceDue: roundMoney(
        parseFloat(p.totalAmount) - parseFloat(p.paidAmount),
      ),
    }));
  }
}

@ApiTags('Finance & Accounts')
@ApiBearerAuth()
@Controller()
export class FinanceController {
  constructor(private readonly service: FinanceService) {}

  @Get('finance/overview')
  @RequirePermissions('accounts:read')
  overview() {
    return this.service.getOverview();
  }

  @Get('finance/receivables')
  @RequirePermissions('accounts:read')
  receivables() {
    return this.service.getReceivables();
  }

  @Get('finance/payables')
  @RequirePermissions('accounts:read')
  payables() {
    return this.service.getPayables();
  }

  @Get('accounts')
  @RequirePermissions('accounts:read')
  listAccounts() {
    return this.service.listAccounts();
  }

  @Post('accounts')
  @RequirePermissions('accounts:write')
  createAccount(@Body() dto: CreateAccountDto, @CurrentUser() actor: AuthUser) {
    return this.service.createAccount(dto, actor);
  }

  @Get('expense-categories')
  @RequirePermissions('expenses:read')
  listCategories() {
    return this.service.listExpenseCategories();
  }

  @Post('expense-categories')
  @RequirePermissions('expenses:write')
  createCategory(@Body() dto: CreateExpenseCategoryDto) {
    return this.service.createExpenseCategory(dto);
  }

  @Get('expenses')
  @RequirePermissions('expenses:read')
  listExpenses(@Query() query: PaginationQueryDto) {
    return this.service.listExpenses(query);
  }

  @Post('expenses')
  @RequirePermissions('expenses:write')
  createExpense(@Body() dto: CreateExpenseDto, @CurrentUser() actor: AuthUser) {
    return this.service.createExpense(dto, actor);
  }

  @Get('payments')
  @RequirePermissions('payments:read')
  listPayments(@Query() query: PaginationQueryDto) {
    return this.service.listPayments(query);
  }

  @Get('transactions')
  @RequirePermissions('accounts:read')
  listTransactions(@Query() query: PaginationQueryDto & { accountId?: string }) {
    return this.service.listTransactions(query);
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Account,
      ExpenseCategory,
      Expense,
      Payment,
      AccountTransaction,
      Sale,
      Purchase,
    ]),
  ],
  providers: [FinanceService],
  controllers: [FinanceController],
  exports: [FinanceService],
})
export class FinanceModule {}
