"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinanceModule = exports.FinanceController = exports.FinanceService = exports.CreateExpenseDto = exports.CreateExpenseCategoryDto = exports.CreateAccountDto = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
const entities_1 = require("../../database/entities");
const enums_1 = require("../../common/enums");
const helpers_1 = require("../../common/helpers");
const permissions_decorator_1 = require("../../common/decorators/permissions.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const audit_module_1 = require("../audit/audit.module");
class CreateAccountDto {
    name;
    type;
    accountNumber;
    bankName;
    balance;
}
exports.CreateAccountDto = CreateAccountDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAccountDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(enums_1.AccountType),
    __metadata("design:type", String)
], CreateAccountDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAccountDto.prototype, "accountNumber", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAccountDto.prototype, "bankName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateAccountDto.prototype, "balance", void 0);
class CreateExpenseCategoryDto {
    name;
    description;
}
exports.CreateExpenseCategoryDto = CreateExpenseCategoryDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateExpenseCategoryDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateExpenseCategoryDto.prototype, "description", void 0);
class CreateExpenseDto {
    categoryId;
    accountId;
    amount;
    expenseDate;
    payee;
    reference;
    notes;
}
exports.CreateExpenseDto = CreateExpenseDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateExpenseDto.prototype, "categoryId", void 0);
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateExpenseDto.prototype, "accountId", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0.01),
    __metadata("design:type", Number)
], CreateExpenseDto.prototype, "amount", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateExpenseDto.prototype, "expenseDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateExpenseDto.prototype, "payee", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateExpenseDto.prototype, "reference", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateExpenseDto.prototype, "notes", void 0);
let FinanceService = class FinanceService {
    accRepo;
    expCatRepo;
    expRepo;
    payRepo;
    txRepo;
    saleRepo;
    purchaseRepo;
    dataSource;
    audit;
    constructor(accRepo, expCatRepo, expRepo, payRepo, txRepo, saleRepo, purchaseRepo, dataSource, audit) {
        this.accRepo = accRepo;
        this.expCatRepo = expCatRepo;
        this.expRepo = expRepo;
        this.payRepo = payRepo;
        this.txRepo = txRepo;
        this.saleRepo = saleRepo;
        this.purchaseRepo = purchaseRepo;
        this.dataSource = dataSource;
        this.audit = audit;
    }
    listAccounts() {
        return this.accRepo.find({ order: { name: 'ASC' } });
    }
    async createAccount(dto, actor) {
        const saved = await this.accRepo.save(this.accRepo.create({
            name: dto.name.trim(),
            type: dto.type,
            accountNumber: dto.accountNumber || null,
            bankName: dto.bankName || null,
            balance: (0, helpers_1.toMoneyString)(dto.balance ?? 0),
        }));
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
    createExpenseCategory(dto) {
        return this.expCatRepo.save(this.expCatRepo.create({
            name: dto.name.trim(),
            description: dto.description || null,
        }));
    }
    async listExpenses(query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const qb = this.expRepo
            .createQueryBuilder('e')
            .leftJoinAndSelect('e.category', 'category')
            .leftJoinAndSelect('e.account', 'account');
        if (query.search) {
            const s = `%${query.search.trim().toLowerCase()}%`;
            qb.andWhere('(LOWER(e.expenseNumber) LIKE :s OR LOWER(COALESCE(e.payee, \'\')) LIKE :s OR LOWER(category.name) LIKE :s)', { s });
        }
        qb.orderBy('e.expenseDate', 'DESC').addOrderBy('e.createdAt', 'DESC');
        const [items, total] = await qb
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();
        return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    async createExpense(dto, actor) {
        return this.dataSource.transaction(async (manager) => {
            const account = await manager
                .getRepository(entities_1.Account)
                .createQueryBuilder('a')
                .setLock('pessimistic_write')
                .where('a.id = :id', { id: dto.accountId })
                .getOne();
            if (!account)
                throw new common_1.NotFoundException('Account not found');
            const count = await manager.getRepository(entities_1.Expense).count();
            const expense = await manager.getRepository(entities_1.Expense).save(manager.getRepository(entities_1.Expense).create({
                expenseNumber: (0, helpers_1.generateDocNumber)('EXP', count + 1),
                categoryId: dto.categoryId,
                accountId: account.id,
                amount: (0, helpers_1.toMoneyString)(dto.amount),
                expenseDate: dto.expenseDate || new Date().toISOString().slice(0, 10),
                payee: dto.payee || null,
                reference: dto.reference || null,
                notes: dto.notes || null,
                createdById: actor.id,
            }));
            const newBal = (0, helpers_1.roundMoney)(parseFloat(account.balance) - dto.amount);
            account.balance = (0, helpers_1.toMoneyString)(newBal);
            await manager.getRepository(entities_1.Account).save(account);
            await manager.getRepository(entities_1.AccountTransaction).save(manager.getRepository(entities_1.AccountTransaction).create({
                accountId: account.id,
                type: enums_1.TransactionType.EXPENSE,
                amount: (0, helpers_1.toMoneyString)(-dto.amount),
                balanceAfter: (0, helpers_1.toMoneyString)(newBal),
                sourceType: 'EXPENSE',
                sourceId: expense.id,
                description: `Expense ${expense.expenseNumber}${dto.payee ? ` - ${dto.payee}` : ''}`,
                actorId: actor.id,
            }));
            await this.audit.log({
                actor,
                action: 'CREATE_EXPENSE',
                entity: 'Expense',
                entityId: expense.id,
                metadata: { expenseNumber: expense.expenseNumber, amount: dto.amount },
            }, manager);
            return expense;
        });
    }
    async listPayments(query) {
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
    async listTransactions(query) {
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
        const totalBalance = (0, helpers_1.roundMoney)(accounts.reduce((s, a) => s + parseFloat(a.balance), 0));
        const sales = await this.saleRepo.find();
        const totalIncome = (0, helpers_1.roundMoney)(sales
            .filter((s) => s.status !== enums_1.SaleStatus.CANCELLED)
            .reduce((sum, s) => sum + parseFloat(s.paidAmount), 0));
        const totalReceivables = (0, helpers_1.roundMoney)(sales
            .filter((s) => s.status !== enums_1.SaleStatus.CANCELLED &&
            s.paymentStatus !== enums_1.PaymentStatus.PAID)
            .reduce((sum, s) => sum + (parseFloat(s.totalAmount) - parseFloat(s.paidAmount)), 0));
        const purchases = await this.purchaseRepo.find();
        const totalPayables = (0, helpers_1.roundMoney)(purchases
            .filter((p) => p.paymentStatus !== enums_1.PaymentStatus.PAID)
            .reduce((sum, p) => sum + (parseFloat(p.totalAmount) - parseFloat(p.paidAmount)), 0));
        const expenses = await this.expRepo.find();
        const totalExpenses = (0, helpers_1.roundMoney)(expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0));
        const txs = await this.txRepo.find({
            order: { createdAt: 'ASC' },
            take: 500,
        });
        const monthlyMap = new Map();
        for (const t of txs) {
            const m = t.createdAt.toISOString().slice(0, 7);
            const entry = monthlyMap.get(m) ?? { month: m, income: 0, expense: 0 };
            const amt = parseFloat(t.amount);
            if (amt >= 0)
                entry.income = (0, helpers_1.roundMoney)(entry.income + amt);
            else
                entry.expense = (0, helpers_1.roundMoney)(entry.expense + Math.abs(amt));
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
                { paymentStatus: enums_1.PaymentStatus.UNPAID },
                { paymentStatus: enums_1.PaymentStatus.PARTIAL },
            ],
            relations: ['customer'],
            order: { createdAt: 'DESC' },
        });
        return sales
            .filter((s) => s.status !== enums_1.SaleStatus.CANCELLED)
            .map((s) => ({
            ...s,
            balanceDue: (0, helpers_1.roundMoney)(parseFloat(s.totalAmount) - parseFloat(s.paidAmount)),
        }));
    }
    async getPayables() {
        const purchases = await this.purchaseRepo.find({
            where: [
                { paymentStatus: enums_1.PaymentStatus.UNPAID },
                { paymentStatus: enums_1.PaymentStatus.PARTIAL },
            ],
            relations: ['supplier'],
            order: { createdAt: 'DESC' },
        });
        return purchases.map((p) => ({
            ...p,
            balanceDue: (0, helpers_1.roundMoney)(parseFloat(p.totalAmount) - parseFloat(p.paidAmount)),
        }));
    }
};
exports.FinanceService = FinanceService;
exports.FinanceService = FinanceService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Account)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.ExpenseCategory)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.Expense)),
    __param(3, (0, typeorm_1.InjectRepository)(entities_1.Payment)),
    __param(4, (0, typeorm_1.InjectRepository)(entities_1.AccountTransaction)),
    __param(5, (0, typeorm_1.InjectRepository)(entities_1.Sale)),
    __param(6, (0, typeorm_1.InjectRepository)(entities_1.Purchase)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource,
        audit_module_1.AuditService])
], FinanceService);
let FinanceController = class FinanceController {
    service;
    constructor(service) {
        this.service = service;
    }
    overview() {
        return this.service.getOverview();
    }
    receivables() {
        return this.service.getReceivables();
    }
    payables() {
        return this.service.getPayables();
    }
    listAccounts() {
        return this.service.listAccounts();
    }
    createAccount(dto, actor) {
        return this.service.createAccount(dto, actor);
    }
    listCategories() {
        return this.service.listExpenseCategories();
    }
    createCategory(dto) {
        return this.service.createExpenseCategory(dto);
    }
    listExpenses(query) {
        return this.service.listExpenses(query);
    }
    createExpense(dto, actor) {
        return this.service.createExpense(dto, actor);
    }
    listPayments(query) {
        return this.service.listPayments(query);
    }
    listTransactions(query) {
        return this.service.listTransactions(query);
    }
};
exports.FinanceController = FinanceController;
__decorate([
    (0, common_1.Get)('finance/overview'),
    (0, permissions_decorator_1.RequirePermissions)('accounts:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "overview", null);
__decorate([
    (0, common_1.Get)('finance/receivables'),
    (0, permissions_decorator_1.RequirePermissions)('accounts:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "receivables", null);
__decorate([
    (0, common_1.Get)('finance/payables'),
    (0, permissions_decorator_1.RequirePermissions)('accounts:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "payables", null);
__decorate([
    (0, common_1.Get)('accounts'),
    (0, permissions_decorator_1.RequirePermissions)('accounts:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "listAccounts", null);
__decorate([
    (0, common_1.Post)('accounts'),
    (0, permissions_decorator_1.RequirePermissions)('accounts:write'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateAccountDto, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "createAccount", null);
__decorate([
    (0, common_1.Get)('expense-categories'),
    (0, permissions_decorator_1.RequirePermissions)('expenses:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "listCategories", null);
__decorate([
    (0, common_1.Post)('expense-categories'),
    (0, permissions_decorator_1.RequirePermissions)('expenses:write'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateExpenseCategoryDto]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "createCategory", null);
__decorate([
    (0, common_1.Get)('expenses'),
    (0, permissions_decorator_1.RequirePermissions)('expenses:read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [helpers_1.PaginationQueryDto]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "listExpenses", null);
__decorate([
    (0, common_1.Post)('expenses'),
    (0, permissions_decorator_1.RequirePermissions)('expenses:write'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateExpenseDto, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "createExpense", null);
__decorate([
    (0, common_1.Get)('payments'),
    (0, permissions_decorator_1.RequirePermissions)('payments:read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [helpers_1.PaginationQueryDto]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "listPayments", null);
__decorate([
    (0, common_1.Get)('transactions'),
    (0, permissions_decorator_1.RequirePermissions)('accounts:read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "listTransactions", null);
exports.FinanceController = FinanceController = __decorate([
    (0, swagger_1.ApiTags)('Finance & Accounts'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [FinanceService])
], FinanceController);
let FinanceModule = class FinanceModule {
};
exports.FinanceModule = FinanceModule;
exports.FinanceModule = FinanceModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                entities_1.Account,
                entities_1.ExpenseCategory,
                entities_1.Expense,
                entities_1.Payment,
                entities_1.AccountTransaction,
                entities_1.Sale,
                entities_1.Purchase,
            ]),
        ],
        providers: [FinanceService],
        controllers: [FinanceController],
        exports: [FinanceService],
    })
], FinanceModule);
//# sourceMappingURL=finance.module.js.map