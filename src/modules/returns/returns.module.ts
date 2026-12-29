import {
  BadRequestException,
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
  ProductVariant,
  ReturnItem,
  ReturnRecord,
  Sale,
  SaleItem,
} from '../../database/entities';
import {
  ReturnDisposition,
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

export class ReturnItemInputDto {
  @IsUUID() saleItemId: string;
  @Type(() => Number) @IsInt() @Min(1) quantity: number;
  @IsString() condition: string; // 'SELLABLE' | 'DAMAGED'
  @IsOptional() @IsUUID() exchangeVariantId?: string;
}

export class CreateReturnDto {
  @IsUUID() saleId: string;
  @IsString() reason: string;
  @IsEnum(ReturnDisposition) disposition: ReturnDisposition;
  @IsOptional() @IsBoolean() inspected?: boolean;
  @IsOptional() @IsUUID() refundAccountId?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) refundAmount?: number;
  @IsOptional() @IsString() notes?: string;
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ReturnItemInputDto)
  items: ReturnItemInputDto[];
}

@Injectable()
export class ReturnsService {
  constructor(
    @InjectRepository(ReturnRecord)
    private readonly repo: Repository<ReturnRecord>,
    private readonly inventory: InventoryService,
    private readonly dataSource: DataSource,
    private readonly audit: AuditService,
  ) {}

  async list(query: PaginationQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const qb = this.repo
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.sale', 'sale')
      .leftJoinAndSelect('r.items', 'items')
      .leftJoinAndSelect('items.variant', 'variant')
      .leftJoinAndSelect('variant.product', 'product');
    if (query.search) {
      const s = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(r.returnNumber) LIKE :s OR LOWER(sale.invoiceNumber) LIKE :s)',
        { s },
      );
    }
    qb.orderBy('r.createdAt', 'DESC');
    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async create(dto: CreateReturnDto, actor: AuthUser) {
    return this.dataSource.transaction(async (manager) => {
      const sale = await manager.getRepository(Sale).findOne({
        where: { id: dto.saleId },
        relations: ['items'],
      });
      if (!sale) throw new NotFoundException('Original sale not found');

      let calculatedRefund = 0;
      let exchangeDiff = 0;
      const returnItems: ReturnItem[] = [];

      for (const line of dto.items) {
        const saleItem = sale.items.find((i) => i.id === line.saleItemId);
        if (!saleItem) {
          throw new BadRequestException(
            `Sale item ${line.saleItemId} does not belong to this sale`,
          );
        }
        if (line.quantity > saleItem.quantity) {
          throw new BadRequestException(
            `Return qty (${line.quantity}) exceeds sold qty (${saleItem.quantity})`,
          );
        }

        const itemRefund = roundMoney(
          (parseFloat(saleItem.lineTotal) / saleItem.quantity) * line.quantity,
        );
        let restocked = false;

        if (
          dto.inspected &&
          line.condition.toUpperCase() === 'SELLABLE' &&
          dto.disposition !== ReturnDisposition.DAMAGED
        ) {
          await this.inventory.applyStockChange(manager, {
            variantId: saleItem.variantId,
            locationId: sale.locationId,
            quantityDelta: line.quantity,
            type: StockMovementType.CUSTOMER_RETURN,
            referenceType: 'RETURN',
            reason: `Customer return restock (${dto.reason})`,
            actorId: actor.id,
          });
          restocked = true;
        }

        if (
          dto.disposition === ReturnDisposition.EXCHANGE &&
          line.exchangeVariantId
        ) {
          const exVar = await manager
            .getRepository(ProductVariant)
            .findOne({ where: { id: line.exchangeVariantId } });
          if (!exVar)
            throw new NotFoundException('Exchange variant not found');
          await this.inventory.applyStockChange(manager, {
            variantId: exVar.id,
            locationId: sale.locationId,
            quantityDelta: -line.quantity,
            type: StockMovementType.SALE,
            referenceType: 'EXCHANGE',
            reason: `Exchange replacement for ${sale.invoiceNumber}`,
            actorId: actor.id,
          });
          const exPrice = parseFloat(exVar.sellingPrice) * line.quantity;
          exchangeDiff += roundMoney(exPrice - itemRefund);
        } else {
          calculatedRefund += itemRefund;
        }

        returnItems.push(
          manager.getRepository(ReturnItem).create({
            saleItemId: saleItem.id,
            variantId: saleItem.variantId,
            exchangeVariantId: line.exchangeVariantId || null,
            quantity: line.quantity,
            condition: line.condition.toUpperCase(),
            restocked,
            refundAmount: toMoneyString(itemRefund),
          }),
        );
      }

      const finalRefund =
        dto.refundAmount !== undefined
          ? roundMoney(dto.refundAmount)
          : roundMoney(calculatedRefund);

      const count = await manager.getRepository(ReturnRecord).count();
      const record = await manager.getRepository(ReturnRecord).save(
        manager.getRepository(ReturnRecord).create({
          returnNumber: generateDocNumber('RET', count + 1),
          saleId: sale.id,
          reason: dto.reason,
          disposition: dto.disposition,
          refundAmount: toMoneyString(finalRefund),
          exchangeDifference: toMoneyString(exchangeDiff),
          inspected: dto.inspected ?? false,
          notes: dto.notes || null,
          createdById: actor.id,
          items: returnItems,
        }),
      );

      if (finalRefund > 0 && dto.refundAccountId) {
        const account = await manager
          .getRepository(Account)
          .createQueryBuilder('a')
          .setLock('pessimistic_write')
          .where('a.id = :id', { id: dto.refundAccountId })
          .getOne();
        if (!account) throw new NotFoundException('Refund account not found');
        const newBal = roundMoney(parseFloat(account.balance) - finalRefund);
        account.balance = toMoneyString(newBal);
        await manager.getRepository(Account).save(account);
        await manager.getRepository(AccountTransaction).save(
          manager.getRepository(AccountTransaction).create({
            accountId: account.id,
            type: TransactionType.REFUND,
            amount: toMoneyString(-finalRefund),
            balanceAfter: toMoneyString(newBal),
            sourceType: 'RETURN_REFUND',
            sourceId: record.id,
            description: `Refund for return ${record.returnNumber} (${sale.invoiceNumber})`,
            actorId: actor.id,
          }),
        );
      }

      sale.status = SaleStatus.RETURNED;
      await manager.getRepository(Sale).save(sale);

      await this.audit.log(
        {
          actor,
          action: 'CREATE_RETURN',
          entity: 'ReturnRecord',
          entityId: record.id,
          metadata: {
            returnNumber: record.returnNumber,
            saleInvoice: sale.invoiceNumber,
            refundAmount: finalRefund,
            disposition: dto.disposition,
          },
        },
        manager,
      );

      return record;
    });
  }
}

@ApiTags('Returns & Exchanges')
@ApiBearerAuth()
@Controller('returns')
export class ReturnsController {
  constructor(private readonly service: ReturnsService) {}

  @Get()
  @RequirePermissions('returns:read')
  list(@Query() query: PaginationQueryDto) {
    return this.service.list(query);
  }

  @Post()
  @RequirePermissions('returns:write')
  create(@Body() dto: CreateReturnDto, @CurrentUser() actor: AuthUser) {
    return this.service.create(dto, actor);
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ReturnRecord,
      ReturnItem,
      Sale,
      SaleItem,
      ProductVariant,
      Account,
      AccountTransaction,
    ]),
    InventoryModule,
  ],
  providers: [ReturnsService],
  controllers: [ReturnsController],
})
export class ReturnsModule {}
