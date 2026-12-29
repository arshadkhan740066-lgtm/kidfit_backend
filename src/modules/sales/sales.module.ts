import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  Account,
  AccountTransaction,
  Customer,
  Payment,
  ProductVariant,
  Sale,
  SaleItem,
} from '../../database/entities';
import {
  PaymentDirection,
  PaymentMethod,
  PaymentStatus,
  SaleStatus,
  StockMovementType,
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
import { InventoryModule, InventoryService } from '../inventory/inventory.module';

export class SaleItemInputDto {
  @IsUUID() variantId: string;
  @Type(() => Number) @IsInt() @Min(1) quantity: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) unitPrice?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) discountAmount?: number;
}

export class CreateSaleDto {
  @IsOptional() @IsUUID() customerId?: string;
  @IsOptional() @IsUUID() locationId?: string;
  @IsOptional() @IsString() saleDate?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) discountAmount?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) shippingAmount?: number;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsBoolean() confirmImmediately?: boolean;
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SaleItemInputDto)
  items: SaleItemInputDto[];
}

export class RecordPaymentDto {
  @IsUUID() accountId: string;
  @Type(() => Number) @IsNumber() @Min(0.01) amount: number;
  @IsEnum(PaymentMethod) method: PaymentMethod;
  @IsOptional() @IsString() paymentDate?: string;
  @IsOptional() @IsString() reference?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsString() idempotencyKey?: string;
}

@Injectable()
export class SalesService {
  constructor(
    @InjectRepository(Sale) private readonly repo: Repository<Sale>,
    private readonly inventory: InventoryService,
    private readonly dataSource: DataSource,
    private readonly audit: AuditService,
  ) {}

  async list(query: PaginationQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const qb = this.repo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.customer', 'customer')
      .leftJoinAndSelect('s.items', 'items')
      .leftJoinAndSelect('items.variant', 'variant');

    if (query.search) {
      const s = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(s.invoiceNumber) LIKE :s OR LOWER(s.customerNameSnapshot) LIKE :s)',
        { s },
      );
    }
    if (query.status) {
      qb.andWhere('s.status = :status', { status: query.status });
    }
    qb.orderBy('s.createdAt', 'DESC');
    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const sale = await this.repo.findOne({
      where: { id },
      relations: [
        'customer',
        'location',
        'items',
        'items.variant',
        'items.variant.product',
      ],
    });
    if (!sale) throw new NotFoundException('Sale/Order not found');
    const payments = await this.dataSource.getRepository(Payment).find({
      where: { sourceType: 'SALE', sourceId: id },
      relations: ['account'],
      order: { createdAt: 'DESC' },
    });
    return { ...sale, payments };
  }

  async create(dto: CreateSaleDto, actor: AuthUser) {
    const created = await this.dataSource.transaction(async (manager) => {
      let customerName = 'Walk-in Customer';
      if (dto.customerId) {
        const customer = await manager
          .getRepository(Customer)
          .findOne({ where: { id: dto.customerId } });
        if (!customer) throw new NotFoundException('Customer not found');
        customerName = customer.name;
      }

      const location = dto.locationId
        ? await manager.getRepository('locations').findOne({
            where: { id: dto.locationId },
          })
        : await this.inventory.getDefaultLocation(manager);
      if (!location) throw new NotFoundException('Location not found');

      let subtotal = 0;
      let lineDiscounts = 0;
      let taxTotal = 0;
      const items: SaleItem[] = [];

      for (const line of dto.items) {
        const variant = await manager.getRepository(ProductVariant).findOne({
          where: { id: line.variantId },
          relations: ['product'],
        });
        if (!variant)
          throw new NotFoundException(`Variant ${line.variantId} not found`);

        const unitPrice = roundMoney(
          line.unitPrice !== undefined
            ? line.unitPrice
            : parseFloat(variant.sellingPrice),
        );
        const lineBase = roundMoney(unitPrice * line.quantity);
        const disc = roundMoney(line.discountAmount ?? 0);
        const taxable = Math.max(0, lineBase - disc);
        const taxRate = parseFloat(variant.product?.taxRate ?? '0');
        const tax = roundMoney((taxable * taxRate) / 100);
        const lineTotal = roundMoney(taxable + tax);

        subtotal += lineBase;
        lineDiscounts += disc;
        taxTotal += tax;

        items.push(
          manager.getRepository(SaleItem).create({
            variantId: variant.id,
            productNameSnapshot: variant.product?.name ?? variant.sku,
            skuSnapshot: variant.sku,
            quantity: line.quantity,
            unitPrice: toMoneyString(unitPrice),
            unitCostSnapshot: variant.costPrice,
            discountAmount: toMoneyString(disc),
            taxRate: toMoneyString(taxRate),
            lineTotal: toMoneyString(lineTotal),
          }),
        );
      }

      const orderDiscount = roundMoney(dto.discountAmount ?? 0);
      const shipping = roundMoney(dto.shippingAmount ?? 0);
      const totalDiscount = roundMoney(lineDiscounts + orderDiscount);
      const preRound = Math.max(0, subtotal - totalDiscount + taxTotal + shipping);
      const roundedTotal = Math.round(preRound);
      const roundingAmount = roundMoney(roundedTotal - preRound);

      const count = await manager.getRepository(Sale).count();
      const sale = manager.getRepository(Sale).create({
        invoiceNumber: generateDocNumber('INV', count + 1),
        customerId: dto.customerId || null,
        customerNameSnapshot: customerName,
        locationId: (location as { id: string }).id,
        saleDate: dto.saleDate || new Date().toISOString().slice(0, 10),
        status: SaleStatus.DRAFT,
        paymentStatus: PaymentStatus.UNPAID,
        stockDeducted: false,
        subtotal: toMoneyString(subtotal),
        discountAmount: toMoneyString(totalDiscount),
        taxAmount: toMoneyString(taxTotal),
        shippingAmount: toMoneyString(shipping),
        roundingAmount: toMoneyString(roundingAmount),
        totalAmount: toMoneyString(roundedTotal),
        paidAmount: '0.00',
        notes: dto.notes || null,
        createdById: actor.id,
        items,
      });

      const saved = await manager.getRepository(Sale).save(sale);
      await this.audit.log(
        {
          actor,
          action: 'CREATE',
          entity: 'Sale',
          entityId: saved.id,
          metadata: {
            invoiceNumber: saved.invoiceNumber,
            totalAmount: roundedTotal,
          },
        },
        manager,
      );
      return saved;
    });

    if (dto.confirmImmediately) {
      return this.confirmSale(created.id, undefined, actor);
    }
    return this.findOne(created.id);
  }

  async confirmSale(
    saleId: string,
    idempotencyKey: string | undefined,
    actor: AuthUser,
  ) {
    return this.dataSource.transaction(async (manager) => {
      if (idempotencyKey) {
        const existing = await manager
          .getRepository(Sale)
          .findOne({ where: { confirmIdempotencyKey: idempotencyKey } });
        if (existing) return existing;
      }

      const sale = await manager
        .getRepository(Sale)
        .createQueryBuilder('s')
        .setLock('pessimistic_write')
        .leftJoinAndSelect('s.items', 'items')
        .where('s.id = :id', { id: saleId })
        .getOne();

      if (!sale) throw new NotFoundException('Sale not found');
      if (sale.status === SaleStatus.CANCELLED) {
        throw new BadRequestException('Cannot confirm a cancelled sale');
      }
      if (sale.stockDeducted) {
        return sale; // Idempotent safeguard: never deduct twice
      }

      for (const item of sale.items) {
        await this.inventory.applyStockChange(manager, {
          variantId: item.variantId,
          locationId: sale.locationId,
          quantityDelta: -item.quantity,
          type: StockMovementType.SALE,
          referenceType: 'SALE',
          referenceId: sale.id,
          reason: `Sale confirmed: ${sale.invoiceNumber}`,
          actorId: actor.id,
        });
      }

      sale.stockDeducted = true;
      sale.status = SaleStatus.CONFIRMED;
      sale.confirmIdempotencyKey = idempotencyKey || null;
      const saved = await manager.getRepository(Sale).save(sale);

      await this.audit.log(
        {
          actor,
          action: 'CONFIRM_SALE',
          entity: 'Sale',
          entityId: sale.id,
          metadata: { invoiceNumber: sale.invoiceNumber },
        },
        manager,
      );

      await this.audit.notify(
        {
          title: 'New Order Confirmed',
          message: `${sale.invoiceNumber} for ${sale.customerNameSnapshot} (₹${sale.totalAmount}) confirmed.`,
          type: 'ORDER',
          link: '/sales',
        },
        manager,
      );

      return saved;
    });
  }

  async updateStatus(id: string, status: SaleStatus, actor: AuthUser) {
    if (status === SaleStatus.CONFIRMED) {
      return this.confirmSale(id, undefined, actor);
    }
    return this.dataSource.transaction(async (manager) => {
      const sale = await manager.getRepository(Sale).findOne({
        where: { id },
        relations: ['items'],
      });
      if (!sale) throw new NotFoundException('Sale not found');
      if (
        sale.status === SaleStatus.CANCELLED &&
        status !== SaleStatus.CANCELLED
      ) {
        throw new BadRequestException('Cannot reopen a cancelled order');
      }

      if (status === SaleStatus.CANCELLED && sale.stockDeducted) {
        for (const item of sale.items) {
          await this.inventory.applyStockChange(manager, {
            variantId: item.variantId,
            locationId: sale.locationId,
            quantityDelta: item.quantity,
            type: StockMovementType.ADJUSTMENT,
            referenceType: 'SALE_CANCEL',
            referenceId: sale.id,
            reason: `Order cancelled: ${sale.invoiceNumber}`,
            actorId: actor.id,
          });
        }
        sale.stockDeducted = false;
      }

      sale.status = status;
      const saved = await manager.getRepository(Sale).save(sale);
      await this.audit.log(
        {
          actor,
          action: 'STATUS_CHANGE',
          entity: 'Sale',
          entityId: sale.id,
          metadata: { invoiceNumber: sale.invoiceNumber, status },
        },
        manager,
      );
      return saved;
    });
  }

  async recordPayment(saleId: string, dto: RecordPaymentDto, actor: AuthUser) {
    return this.dataSource.transaction(async (manager) => {
      if (dto.idempotencyKey) {
        const existing = await manager
          .getRepository(Payment)
          .findOne({ where: { idempotencyKey: dto.idempotencyKey } });
        if (existing) return existing;
      }

      const sale = await manager
        .getRepository(Sale)
        .createQueryBuilder('s')
        .setLock('pessimistic_write')
        .where('s.id = :id', { id: saleId })
        .getOne();
      if (!sale) throw new NotFoundException('Sale not found');

      const account = await manager
        .getRepository(Account)
        .createQueryBuilder('a')
        .setLock('pessimistic_write')
        .where('a.id = :id', { id: dto.accountId })
        .getOne();
      if (!account) throw new NotFoundException('Account not found');

      const due = roundMoney(
        parseFloat(sale.totalAmount) - parseFloat(sale.paidAmount),
      );
      if (dto.amount > due + 0.001) {
        throw new BadRequestException(
          `Payment amount (${dto.amount}) exceeds balance due (${due})`,
        );
      }

      const pCount = await manager.getRepository(Payment).count();
      const payment = await manager.getRepository(Payment).save(
        manager.getRepository(Payment).create({
          paymentNumber: generateDocNumber('RCP', pCount + 1),
          direction: PaymentDirection.IN,
          sourceType: 'SALE',
          sourceId: sale.id,
          accountId: account.id,
          amount: toMoneyString(dto.amount),
          method: dto.method,
          paymentDate: dto.paymentDate || new Date().toISOString().slice(0, 10),
          reference: dto.reference || null,
          notes: dto.notes || null,
          idempotencyKey: dto.idempotencyKey || null,
          createdById: actor.id,
        }),
      );

      const newPaid = roundMoney(parseFloat(sale.paidAmount) + dto.amount);
      sale.paidAmount = toMoneyString(newPaid);
      sale.paymentStatus =
        newPaid >= parseFloat(sale.totalAmount) - 0.001
          ? PaymentStatus.PAID
          : PaymentStatus.PARTIAL;
      await manager.getRepository(Sale).save(sale);

      const newBal = roundMoney(parseFloat(account.balance) + dto.amount);
      account.balance = toMoneyString(newBal);
      await manager.getRepository(Account).save(account);

      await manager.getRepository(AccountTransaction).save(
        manager.getRepository(AccountTransaction).create({
          accountId: account.id,
          type: TransactionType.INCOME,
          amount: toMoneyString(dto.amount),
          balanceAfter: toMoneyString(newBal),
          sourceType: 'SALE_PAYMENT',
          sourceId: payment.id,
          description: `Payment received for ${sale.invoiceNumber}`,
          actorId: actor.id,
        }),
      );

      await this.audit.log(
        {
          actor,
          action: 'PAYMENT_RECEIVED',
          entity: 'Sale',
          entityId: sale.id,
          metadata: {
            invoiceNumber: sale.invoiceNumber,
            paymentNumber: payment.paymentNumber,
            amount: dto.amount,
          },
        },
        manager,
      );

      await this.audit.notify(
        {
          title: 'Payment Received',
          message: `₹${toMoneyString(dto.amount)} received for ${sale.invoiceNumber}.`,
          type: 'PAYMENT',
          link: '/accounts',
        },
        manager,
      );

      return payment;
    });
  }
}

@ApiTags('Sales & Orders')
@ApiBearerAuth()
@Controller('sales')
export class SalesController {
  constructor(private readonly service: SalesService) {}

  @Get()
  @RequirePermissions('sales:read')
  list(@Query() query: PaginationQueryDto) {
    return this.service.list(query);
  }

  @Get(':id')
  @RequirePermissions('sales:read')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @RequirePermissions('sales:write')
  create(@Body() dto: CreateSaleDto, @CurrentUser() actor: AuthUser) {
    return this.service.create(dto, actor);
  }

  @Post(':id/confirm')
  @RequirePermissions('sales:confirm')
  confirm(
    @Param('id') id: string,
    @Body('idempotencyKey') idempotencyKey: string | undefined,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.confirmSale(id, idempotencyKey, actor);
  }

  @Patch(':id/status')
  @RequirePermissions('sales:write')
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: SaleStatus,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.updateStatus(id, status, actor);
  }

  @Post(':id/payments')
  @RequirePermissions('payments:write')
  recordPayment(
    @Param('id') id: string,
    @Body() dto: RecordPaymentDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.recordPayment(id, dto, actor);
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Sale,
      SaleItem,
      Customer,
      ProductVariant,
      Account,
      Payment,
      AccountTransaction,
    ]),
    InventoryModule,
  ],
  providers: [SalesService],
  controllers: [SalesController],
  exports: [SalesService],
})
export class SalesModule {}
