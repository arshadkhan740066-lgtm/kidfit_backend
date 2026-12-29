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
import { DataSource, EntityManager, Repository } from 'typeorm';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  NotEquals,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  Location,
  ProductVariant,
  StockBalance,
  StockMovement,
} from '../../database/entities';
import { StockMovementType } from '../../common/enums';
import { PaginationQueryDto, roundMoney } from '../../common/helpers';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import {
  AuthUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.module';

export class StockAdjustmentDto {
  @IsUUID() variantId: string;
  @IsOptional() @IsUUID() locationId?: string;
  @Type(() => Number) @IsInt() @NotEquals(0) quantityDelta: number;
  @IsOptional() @IsEnum(StockMovementType) type?: StockMovementType;
  @IsString() reason: string;
}

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Location) private readonly locRepo: Repository<Location>,
    @InjectRepository(StockBalance)
    private readonly balRepo: Repository<StockBalance>,
    @InjectRepository(StockMovement)
    private readonly movRepo: Repository<StockMovement>,
    private readonly dataSource: DataSource,
    private readonly audit: AuditService,
  ) {}

  async getDefaultLocation(manager?: EntityManager): Promise<Location> {
    const repo = manager ? manager.getRepository(Location) : this.locRepo;
    let loc = await repo.findOne({ where: { isDefault: true } });
    if (!loc) {
      loc = await repo.findOne({ order: { createdAt: 'ASC' } });
    }
    if (!loc) {
      loc = await repo.save(
        repo.create({
          code: 'MAIN',
          name: 'Main Store / Warehouse',
          isDefault: true,
        }),
      );
    }
    return loc;
  }

  listLocations() {
    return this.locRepo.find({ order: { isDefault: 'DESC', name: 'ASC' } });
  }

  /**
   * Concurrency-safe stock change inside an existing transaction.
   * Always appends an immutable StockMovement record.
   */
  async applyStockChange(
    manager: EntityManager,
    params: {
      variantId: string;
      locationId: string;
      quantityDelta: number;
      type: StockMovementType;
      referenceType?: string;
      referenceId?: string;
      reason?: string;
      actorId?: string | null;
      damagedDelta?: number;
      allowNegative?: boolean;
    },
  ): Promise<{ balance: StockBalance; movement: StockMovement }> {
    const balRepo = manager.getRepository(StockBalance);
    const movRepo = manager.getRepository(StockMovement);

    let balance = await balRepo
      .createQueryBuilder('b')
      .setLock('pessimistic_write')
      .where('b.variantId = :vid AND b.locationId = :lid', {
        vid: params.variantId,
        lid: params.locationId,
      })
      .getOne();

    if (!balance) {
      balance = balRepo.create({
        variantId: params.variantId,
        locationId: params.locationId,
        quantityOnHand: 0,
        quantityDamaged: 0,
      });
    }

    const nextQty = balance.quantityOnHand + params.quantityDelta;
    if (!params.allowNegative && nextQty < 0) {
      throw new BadRequestException(
        `Insufficient stock. Available: ${balance.quantityOnHand}, requested change: ${params.quantityDelta}`,
      );
    }

    balance.quantityOnHand = nextQty;
    if (params.damagedDelta) {
      balance.quantityDamaged = Math.max(
        0,
        balance.quantityDamaged + params.damagedDelta,
      );
    }
    await balRepo.save(balance);

    const movement = await movRepo.save(
      movRepo.create({
        variantId: params.variantId,
        locationId: params.locationId,
        type: params.type,
        quantityDelta: params.quantityDelta,
        balanceAfter: nextQty,
        referenceType: params.referenceType ?? null,
        referenceId: params.referenceId ?? null,
        reason: params.reason ?? null,
        actorId: params.actorId ?? null,
      }),
    );

    return { balance, movement };
  }

  async getOverview() {
    const rows = await this.balRepo
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.variant', 'v')
      .leftJoinAndSelect('v.product', 'p')
      .leftJoinAndSelect('b.location', 'l')
      .getMany();

    let totalStock = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    let inStockCount = 0;
    let inventoryValue = 0;

    for (const r of rows) {
      totalStock += r.quantityOnHand;
      inventoryValue += r.quantityOnHand * parseFloat(r.variant.costPrice);
      if (r.quantityOnHand <= 0) {
        outOfStockCount++;
      } else if (r.quantityOnHand <= r.variant.reorderLevel) {
        lowStockCount++;
      } else {
        inStockCount++;
      }
    }

    return {
      totalStock,
      lowStockCount,
      outOfStockCount,
      inStockCount,
      inventoryValue: roundMoney(inventoryValue),
      totalSkus: rows.length,
    };
  }

  async listBalances(
    query: PaginationQueryDto & { locationId?: string; filter?: string },
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const qb = this.balRepo
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.variant', 'v')
      .leftJoinAndSelect('v.product', 'p')
      .leftJoinAndSelect('p.category', 'cat')
      .leftJoinAndSelect('b.location', 'l');

    if (query.locationId) {
      qb.andWhere('b.locationId = :lid', { lid: query.locationId });
    }
    if (query.search) {
      const s = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(v.sku) LIKE :s OR LOWER(p.name) LIKE :s OR LOWER(v.colour) LIKE :s OR LOWER(v.size) LIKE :s)',
        { s },
      );
    }
    if (query.filter === 'low') {
      qb.andWhere('b.quantityOnHand > 0 AND b.quantityOnHand <= v.reorderLevel');
    } else if (query.filter === 'out') {
      qb.andWhere('b.quantityOnHand <= 0');
    }

    qb.orderBy('b.updatedAt', 'DESC');
    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getLowStock() {
    return this.balRepo
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.variant', 'v')
      .leftJoinAndSelect('v.product', 'p')
      .leftJoinAndSelect('b.location', 'l')
      .where('b.quantityOnHand <= v.reorderLevel')
      .orderBy('b.quantityOnHand', 'ASC')
      .take(50)
      .getMany();
  }

  async listMovements(query: PaginationQueryDto & { variantId?: string }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 30;
    const qb = this.movRepo
      .createQueryBuilder('m')
      .leftJoinAndSelect('m.variant', 'v')
      .leftJoinAndSelect('v.product', 'p')
      .leftJoinAndSelect('m.location', 'l')
      .leftJoinAndSelect('m.actor', 'a');

    if (query.variantId) {
      qb.andWhere('m.variantId = :vid', { vid: query.variantId });
    }
    if (query.search) {
      const s = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(v.sku) LIKE :s OR LOWER(p.name) LIKE :s OR LOWER(COALESCE(m.reason, \'\')) LIKE :s)',
        { s },
      );
    }
    qb.orderBy('m.createdAt', 'DESC');
    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async adjustStock(dto: StockAdjustmentDto, actor: AuthUser) {
    return this.dataSource.transaction(async (manager) => {
      const variant = await manager.getRepository(ProductVariant).findOne({
        where: { id: dto.variantId },
        relations: ['product'],
      });
      if (!variant) throw new NotFoundException('Product variant not found');
      const location = dto.locationId
        ? await manager
            .getRepository(Location)
            .findOne({ where: { id: dto.locationId } })
        : await this.getDefaultLocation(manager);
      if (!location) throw new NotFoundException('Location not found');

      const movementType = dto.type ?? StockMovementType.ADJUSTMENT;
      const result = await this.applyStockChange(manager, {
        variantId: variant.id,
        locationId: location.id,
        quantityDelta: dto.quantityDelta,
        type: movementType,
        referenceType: 'MANUAL_ADJUSTMENT',
        reason: dto.reason,
        actorId: actor.id,
        damagedDelta:
          movementType === StockMovementType.DAMAGED && dto.quantityDelta < 0
            ? Math.abs(dto.quantityDelta)
            : 0,
      });

      await this.audit.log(
        {
          actor,
          action: 'STOCK_ADJUSTMENT',
          entity: 'ProductVariant',
          entityId: variant.id,
          metadata: {
            sku: variant.sku,
            quantityDelta: dto.quantityDelta,
            balanceAfter: result.balance.quantityOnHand,
            reason: dto.reason,
            type: movementType,
          },
        },
        manager,
      );

      if (result.balance.quantityOnHand <= variant.reorderLevel) {
        await this.audit.notify(
          {
            title: 'Low Stock Alert',
            message: `${variant.product?.name ?? variant.sku} (${variant.sku}) is down to ${result.balance.quantityOnHand} units.`,
            type: 'LOW_STOCK',
            link: '/inventory',
          },
          manager,
        );
      }
      return result;
    });
  }
}

@ApiTags('Inventory')
@ApiBearerAuth()
@Controller('inventory')
export class InventoryController {
  constructor(private readonly service: InventoryService) {}

  @Get('locations')
  @RequirePermissions('inventory:read')
  listLocations() {
    return this.service.listLocations();
  }

  @Get('overview')
  @RequirePermissions('inventory:read')
  getOverview() {
    return this.service.getOverview();
  }

  @Get()
  @RequirePermissions('inventory:read')
  listBalances(
    @Query()
    query: PaginationQueryDto & { locationId?: string; filter?: string },
  ) {
    return this.service.listBalances(query);
  }

  @Get('low-stock')
  @RequirePermissions('inventory:read')
  getLowStock() {
    return this.service.getLowStock();
  }

  @Get('movements')
  @RequirePermissions('inventory:read')
  listMovements(@Query() query: PaginationQueryDto & { variantId?: string }) {
    return this.service.listMovements(query);
  }

  @Post('adjustments')
  @RequirePermissions('inventory:adjust')
  adjustStock(@Body() dto: StockAdjustmentDto, @CurrentUser() actor: AuthUser) {
    return this.service.adjustStock(dto, actor);
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Location,
      StockBalance,
      StockMovement,
      ProductVariant,
    ]),
  ],
  providers: [InventoryService],
  controllers: [InventoryController],
  exports: [InventoryService],
})
export class InventoryModule {}
