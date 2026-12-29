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
  GoodsReceipt,
  Payment,
  ProductVariant,
  Purchase,
  PurchaseItem,
  ReceiptItem,
  Supplier,
} from '../../database/entities';
import {
  PaymentDirection,
  PaymentMethod,
  PaymentStatus,
  PurchaseStatus,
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

export class PurchaseItemInputDto {
  @IsUUID() variantId: string;
  @Type(() => Number) @IsInt() @Min(1) orderedQty: number;
  @Type(() => Number) @IsNumber() @Min(0) unitCost: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) discountAmount?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) taxRate?: number;
}

export class CreatePurchaseDto {
  @IsUUID() supplierId: string;
  @IsOptional() @IsUUID() locationId?: string;
  @IsOptional() @IsString() orderDate?: string;
  @IsOptional() @IsString() expectedDate?: string;
  @IsOptional() @IsString() dueDate?: string;
  @IsOptional() @IsString() supplierInvoiceRef?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsEnum(PurchaseStatus) status?: PurchaseStatus;
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PurchaseItemInputDto)
  items: PurchaseItemInputDto[];
}

export class ReceiptItemInputDto {
  @IsUUID() purchaseItemId: string;
  @Type(() => Number) @IsInt() @Min(0) receivedQty: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) damagedQty?: number;
  @IsOptional() @IsString() notes?: string;
}

export class CreateGoodsReceiptDto {
  @IsOptional() @IsString() idempotencyKey?: string;
  @IsOptional() @IsString() notes?: string;
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ReceiptItemInputDto)
  items: ReceiptItemInputDto[];
}

export class PurchasePaymentDto {
  @IsUUID() accountId: string;
  @Type(() => Number) @IsNumber() @Min(0.01) amount: number;
  @IsEnum(PaymentMethod) method: PaymentMethod;
  @IsOptional() @IsString() paymentDate?: string;
  @IsOptional() @IsString() reference?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsString() idempotencyKey?: string;
}

@Injectable()
export class PurchasesService {
  constructor(
    @InjectRepository(Purchase) private readonly repo: Repository<Purchase>,
    private readonly inventory: InventoryService,
    private readonly dataSource: DataSource,
    private readonly audit: AuditService,
  ) {}

  async list(query: PaginationQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const qb = this.repo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.supplier', 'supplier')
      .leftJoinAndSelect('p.location', 'location')
      .leftJoinAndSelect('p.items', 'items')
      .leftJoinAndSelect('items.variant', 'variant')
      .leftJoinAndSelect('variant.product', 'product');

    if (query.search) {
      const s = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(p.poNumber) LIKE :s OR LOWER(supplier.businessName) LIKE :s)',
        { s },
      );
    }
    if (query.status) {
      qb.andWhere('p.status = :status', { status: query.status });
    }
    qb.orderBy('p.createdAt', 'DESC');
    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const po = await this.repo.findOne({
      where: { id },
      relations: [
        'supplier',
        'location',
        'items',
        'items.variant',
        'items.variant.product',
        'receipts',
        'receipts.items',
      ],
    });
    if (!po) throw new NotFoundException('Purchase order not found');
    return po;
  }

  async create(dto: CreatePurchaseDto, actor: AuthUser) {
    return this.dataSource.transaction(async (manager) => {
      const supplier = await manager
        .getRepository(Supplier)
        .findOne({ where: { id: dto.supplierId } });
      if (!supplier) throw new NotFoundException('Supplier not found');

      const location = dto.locationId
        ? await manager
            .getRepository(Purchase)
            .manager.getRepository('locations')
            .findOne({ where: { id: dto.locationId } })
        : await this.inventory.getDefaultLocation(manager);
      if (!location) throw new NotFoundException('Location not found');

      let subtotal = 0;
      let totalDiscount = 0;
      let totalTax = 0;
      const items: PurchaseItem[] = [];

      for (const line of dto.items) {
        const variant = await manager
          .getRepository(ProductVariant)
          .findOne({ where: { id: line.variantId } });
        if (!variant)
          throw new NotFoundException(`Variant ${line.variantId} not found`);
        const base = roundMoney(line.orderedQty * line.unitCost);
        const disc = roundMoney(line.discountAmount ?? 0);
        const taxable = Math.max(0, base - disc);
        const taxRate = line.taxRate ?? 0;
        const tax = roundMoney((taxable * taxRate) / 100);
        const lineTotal = roundMoney(taxable + tax);

        subtotal += base;
        totalDiscount += disc;
        totalTax += tax;

        items.push(
          manager.getRepository(PurchaseItem).create({
            variantId: variant.id,
            orderedQty: line.orderedQty,
            receivedQty: 0,
            damagedQty: 0,
            unitCost: toMoneyString(line.unitCost),
            discountAmount: toMoneyString(disc),
            taxRate: toMoneyString(taxRate),
            lineTotal: toMoneyString(lineTotal),
          }),
        );
      }

      const totalAmount = roundMoney(subtotal - totalDiscount + totalTax);
      const count = await manager.getRepository(Purchase).count();
      const po = manager.getRepository(Purchase).create({
        poNumber: generateDocNumber('PO', count + 1),
        supplierId: supplier.id,
        locationId: (location as { id: string }).id,
        orderDate: dto.orderDate || new Date().toISOString().slice(0, 10),
        expectedDate: dto.expectedDate || null,
        dueDate: dto.dueDate || null,
        status: dto.status ?? PurchaseStatus.ORDERED,
        paymentStatus: PaymentStatus.UNPAID,
        subtotal: toMoneyString(subtotal),
        discountAmount: toMoneyString(totalDiscount),
        taxAmount: toMoneyString(totalTax),
        totalAmount: toMoneyString(totalAmount),
        paidAmount: '0.00',
        supplierInvoiceRef: dto.supplierInvoiceRef || null,
        notes: dto.notes || null,
        createdById: actor.id,
        items,
      });

      const saved = await manager.getRepository(Purchase).save(po);
      await this.audit.log(
        {
          actor,
          action: 'CREATE',
          entity: 'Purchase',
          entityId: saved.id,
          metadata: { poNumber: saved.poNumber, totalAmount },
        },
        manager,
      );
      return saved;
    });
  }

  async updateStatus(id: string, status: PurchaseStatus, actor: AuthUser) {
    const po = await this.repo.findOne({ where: { id } });
    if (!po) throw new NotFoundException('Purchase order not found');
    if (po.status === PurchaseStatus.RECEIVED && status !== PurchaseStatus.RECEIVED) {
      throw new BadRequestException('Cannot change status of a fully received PO');
    }
    po.status = status;
    const saved = await this.repo.save(po);
    await this.audit.log({
      actor,
      action: 'STATUS_CHANGE',
      entity: 'Purchase',
      entityId: po.id,
      metadata: { poNumber: po.poNumber, status },
    });
    return saved;
  }

  async receiveGoods(
    purchaseId: string,
    dto: CreateGoodsReceiptDto,
    actor: AuthUser,
  ) {
    return this.dataSource.transaction(async (manager) => {
      if (dto.idempotencyKey) {
        const existing = await manager
          .getRepository(GoodsReceipt)
          .findOne({ where: { idempotencyKey: dto.idempotencyKey } });
        if (existing) {
          return this.findOne(purchaseId);
        }
      }

      const po = await manager.getRepository(Purchase).findOne({
        where: { id: purchaseId },
        relations: ['items'],
      });
      if (!po) throw new NotFoundException('Purchase order not found');
      if (
        po.status === PurchaseStatus.CANCELLED ||
        po.status === PurchaseStatus.RECEIVED
      ) {
        throw new BadRequestException(
          `Cannot receive goods for PO in status ${po.status}`,
        );
      }

      const receiptItems: ReceiptItem[] = [];
      let anyReceived = false;

      for (const line of dto.items) {
        const poItem = po.items.find((i) => i.id === line.purchaseItemId);
        if (!poItem) {
          throw new BadRequestException(
            `Purchase item ${line.purchaseItemId} not found on PO`,
          );
        }
        const remaining = poItem.orderedQty - poItem.receivedQty - poItem.damagedQty;
        const damaged = line.damagedQty ?? 0;
        if (line.receivedQty + damaged > remaining) {
          throw new BadRequestException(
            `Cannot receive ${line.receivedQty + damaged} units (only ${remaining} remaining)`,
          );
        }
        if (line.receivedQty === 0 && damaged === 0) continue;
        anyReceived = true;

        poItem.receivedQty += line.receivedQty;
        poItem.damagedQty += damaged;
        await manager.getRepository(PurchaseItem).save(poItem);

        if (line.receivedQty > 0) {
          await this.inventory.applyStockChange(manager, {
            variantId: poItem.variantId,
            locationId: po.locationId,
            quantityDelta: line.receivedQty,
            type: StockMovementType.PURCHASE_RECEIPT,
            referenceType: 'PURCHASE',
            referenceId: po.id,
            reason: `Goods receipt for ${po.poNumber}`,
            actorId: actor.id,
          });
        }

        receiptItems.push(
          manager.getRepository(ReceiptItem).create({
            purchaseItemId: poItem.id,
            variantId: poItem.variantId,
            receivedQty: line.receivedQty,
            damagedQty: damaged,
            notes: line.notes || null,
          }),
        );
      }

      if (!anyReceived) {
        throw new BadRequestException('No quantities specified to receive');
      }

      const rCount = await manager.getRepository(GoodsReceipt).count();
      const receipt = manager.getRepository(GoodsReceipt).create({
        receiptNumber: generateDocNumber('GRN', rCount + 1),
        purchaseId: po.id,
        idempotencyKey: dto.idempotencyKey || null,
        notes: dto.notes || null,
        receivedById: actor.id,
        items: receiptItems,
      });
      await manager.getRepository(GoodsReceipt).save(receipt);

      const allComplete = po.items.every(
        (i) => i.receivedQty + i.damagedQty >= i.orderedQty,
      );
      po.status = allComplete
        ? PurchaseStatus.RECEIVED
        : PurchaseStatus.PARTIALLY_RECEIVED;
      await manager.getRepository(Purchase).save(po);

      await this.audit.log(
        {
          actor,
          action: 'GOODS_RECEIPT',
          entity: 'Purchase',
          entityId: po.id,
          metadata: {
            poNumber: po.poNumber,
            receiptNumber: receipt.receiptNumber,
            status: po.status,
          },
        },
        manager,
      );

      await this.audit.notify(
        {
          title: 'Purchase Received',
          message: `Goods receipt ${receipt.receiptNumber} recorded for ${po.poNumber}.`,
          type: 'ORDER',
          link: '/purchases',
        },
        manager,
      );

      return { receipt, purchase: po };
    });
  }

  async recordPayment(
    purchaseId: string,
    dto: PurchasePaymentDto,
    actor: AuthUser,
  ) {
    return this.dataSource.transaction(async (manager) => {
      if (dto.idempotencyKey) {
        const existing = await manager
          .getRepository(Payment)
          .findOne({ where: { idempotencyKey: dto.idempotencyKey } });
        if (existing) return existing;
      }

      const po = await manager
        .getRepository(Purchase)
        .createQueryBuilder('p')
        .setLock('pessimistic_write')
        .where('p.id = :id', { id: purchaseId })
        .getOne();
      if (!po) throw new NotFoundException('Purchase order not found');

      const account = await manager
        .getRepository(Account)
        .createQueryBuilder('a')
        .setLock('pessimistic_write')
        .where('a.id = :id', { id: dto.accountId })
        .getOne();
      if (!account) throw new NotFoundException('Account not found');

      const due = roundMoney(parseFloat(po.totalAmount) - parseFloat(po.paidAmount));
      if (dto.amount > due + 0.001) {
        throw new BadRequestException(
          `Payment amount (${dto.amount}) exceeds balance due (${due})`,
        );
      }

      const pCount = await manager.getRepository(Payment).count();
      const payment = await manager.getRepository(Payment).save(
        manager.getRepository(Payment).create({
          paymentNumber: generateDocNumber('PAY', pCount + 1),
          direction: PaymentDirection.OUT,
          sourceType: 'PURCHASE',
          sourceId: po.id,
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

      const newPaid = roundMoney(parseFloat(po.paidAmount) + dto.amount);
      po.paidAmount = toMoneyString(newPaid);
      po.paymentStatus =
        newPaid >= parseFloat(po.totalAmount) - 0.001
          ? PaymentStatus.PAID
          : PaymentStatus.PARTIAL;
      await manager.getRepository(Purchase).save(po);

      const newBal = roundMoney(parseFloat(account.balance) - dto.amount);
      account.balance = toMoneyString(newBal);
      await manager.getRepository(Account).save(account);

      await manager.getRepository(AccountTransaction).save(
        manager.getRepository(AccountTransaction).create({
          accountId: account.id,
          type: TransactionType.EXPENSE,
          amount: toMoneyString(-dto.amount),
          balanceAfter: toMoneyString(newBal),
          sourceType: 'PURCHASE_PAYMENT',
          sourceId: payment.id,
          description: `Supplier payment for ${po.poNumber}`,
          actorId: actor.id,
        }),
      );

      await this.audit.log(
        {
          actor,
          action: 'PURCHASE_PAYMENT',
          entity: 'Purchase',
          entityId: po.id,
          metadata: { paymentNumber: payment.paymentNumber, amount: dto.amount },
        },
        manager,
      );
      return payment;
    });
  }
}

@ApiTags('Purchases')
@ApiBearerAuth()
@Controller('purchases')
export class PurchasesController {
  constructor(private readonly service: PurchasesService) {}

  @Get()
  @RequirePermissions('purchases:read')
  list(@Query() query: PaginationQueryDto) {
    return this.service.list(query);
  }

  @Get(':id')
  @RequirePermissions('purchases:read')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @RequirePermissions('purchases:write')
  create(@Body() dto: CreatePurchaseDto, @CurrentUser() actor: AuthUser) {
    return this.service.create(dto, actor);
  }

  @Patch(':id/status')
  @RequirePermissions('purchases:write')
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: PurchaseStatus,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.updateStatus(id, status, actor);
  }

  @Post(':id/receipts')
  @RequirePermissions('purchases:receive')
  receiveGoods(
    @Param('id') id: string,
    @Body() dto: CreateGoodsReceiptDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.receiveGoods(id, dto, actor);
  }

  @Post(':id/payments')
  @RequirePermissions('payments:write')
  recordPayment(
    @Param('id') id: string,
    @Body() dto: PurchasePaymentDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.recordPayment(id, dto, actor);
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Purchase,
      PurchaseItem,
      GoodsReceipt,
      ReceiptItem,
      Supplier,
      ProductVariant,
      Account,
      Payment,
      AccountTransaction,
    ]),
    InventoryModule,
  ],
  providers: [PurchasesService],
  controllers: [PurchasesController],
  exports: [PurchasesService],
})
export class PurchasesModule {}
