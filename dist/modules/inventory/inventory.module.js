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
exports.InventoryModule = exports.InventoryController = exports.InventoryService = exports.StockAdjustmentDto = void 0;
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
class StockAdjustmentDto {
    variantId;
    locationId;
    quantityDelta;
    type;
    reason;
}
exports.StockAdjustmentDto = StockAdjustmentDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], StockAdjustmentDto.prototype, "variantId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], StockAdjustmentDto.prototype, "locationId", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.NotEquals)(0),
    __metadata("design:type", Number)
], StockAdjustmentDto.prototype, "quantityDelta", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.StockMovementType),
    __metadata("design:type", String)
], StockAdjustmentDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], StockAdjustmentDto.prototype, "reason", void 0);
let InventoryService = class InventoryService {
    locRepo;
    balRepo;
    movRepo;
    dataSource;
    audit;
    constructor(locRepo, balRepo, movRepo, dataSource, audit) {
        this.locRepo = locRepo;
        this.balRepo = balRepo;
        this.movRepo = movRepo;
        this.dataSource = dataSource;
        this.audit = audit;
    }
    async getDefaultLocation(manager) {
        const repo = manager ? manager.getRepository(entities_1.Location) : this.locRepo;
        let loc = await repo.findOne({ where: { isDefault: true } });
        if (!loc) {
            loc = await repo.findOne({ order: { createdAt: 'ASC' } });
        }
        if (!loc) {
            loc = await repo.save(repo.create({
                code: 'MAIN',
                name: 'Main Store / Warehouse',
                isDefault: true,
            }));
        }
        return loc;
    }
    listLocations() {
        return this.locRepo.find({ order: { isDefault: 'DESC', name: 'ASC' } });
    }
    async applyStockChange(manager, params) {
        const balRepo = manager.getRepository(entities_1.StockBalance);
        const movRepo = manager.getRepository(entities_1.StockMovement);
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
            throw new common_1.BadRequestException(`Insufficient stock. Available: ${balance.quantityOnHand}, requested change: ${params.quantityDelta}`);
        }
        balance.quantityOnHand = nextQty;
        if (params.damagedDelta) {
            balance.quantityDamaged = Math.max(0, balance.quantityDamaged + params.damagedDelta);
        }
        await balRepo.save(balance);
        const movement = await movRepo.save(movRepo.create({
            variantId: params.variantId,
            locationId: params.locationId,
            type: params.type,
            quantityDelta: params.quantityDelta,
            balanceAfter: nextQty,
            referenceType: params.referenceType ?? null,
            referenceId: params.referenceId ?? null,
            reason: params.reason ?? null,
            actorId: params.actorId ?? null,
        }));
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
            }
            else if (r.quantityOnHand <= r.variant.reorderLevel) {
                lowStockCount++;
            }
            else {
                inStockCount++;
            }
        }
        return {
            totalStock,
            lowStockCount,
            outOfStockCount,
            inStockCount,
            inventoryValue: (0, helpers_1.roundMoney)(inventoryValue),
            totalSkus: rows.length,
        };
    }
    async listBalances(query) {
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
            qb.andWhere('(LOWER(v.sku) LIKE :s OR LOWER(p.name) LIKE :s OR LOWER(v.colour) LIKE :s OR LOWER(v.size) LIKE :s)', { s });
        }
        if (query.filter === 'low') {
            qb.andWhere('b.quantityOnHand > 0 AND b.quantityOnHand <= v.reorderLevel');
        }
        else if (query.filter === 'out') {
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
    async listMovements(query) {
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
            qb.andWhere('(LOWER(v.sku) LIKE :s OR LOWER(p.name) LIKE :s OR LOWER(COALESCE(m.reason, \'\')) LIKE :s)', { s });
        }
        qb.orderBy('m.createdAt', 'DESC');
        const [items, total] = await qb
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();
        return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    async adjustStock(dto, actor) {
        return this.dataSource.transaction(async (manager) => {
            const variant = await manager.getRepository(entities_1.ProductVariant).findOne({
                where: { id: dto.variantId },
                relations: ['product'],
            });
            if (!variant)
                throw new common_1.NotFoundException('Product variant not found');
            const location = dto.locationId
                ? await manager
                    .getRepository(entities_1.Location)
                    .findOne({ where: { id: dto.locationId } })
                : await this.getDefaultLocation(manager);
            if (!location)
                throw new common_1.NotFoundException('Location not found');
            const movementType = dto.type ?? enums_1.StockMovementType.ADJUSTMENT;
            const result = await this.applyStockChange(manager, {
                variantId: variant.id,
                locationId: location.id,
                quantityDelta: dto.quantityDelta,
                type: movementType,
                referenceType: 'MANUAL_ADJUSTMENT',
                reason: dto.reason,
                actorId: actor.id,
                damagedDelta: movementType === enums_1.StockMovementType.DAMAGED && dto.quantityDelta < 0
                    ? Math.abs(dto.quantityDelta)
                    : 0,
            });
            await this.audit.log({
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
            }, manager);
            if (result.balance.quantityOnHand <= variant.reorderLevel) {
                await this.audit.notify({
                    title: 'Low Stock Alert',
                    message: `${variant.product?.name ?? variant.sku} (${variant.sku}) is down to ${result.balance.quantityOnHand} units.`,
                    type: 'LOW_STOCK',
                    link: '/inventory',
                }, manager);
            }
            return result;
        });
    }
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Location)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.StockBalance)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.StockMovement)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource,
        audit_module_1.AuditService])
], InventoryService);
let InventoryController = class InventoryController {
    service;
    constructor(service) {
        this.service = service;
    }
    listLocations() {
        return this.service.listLocations();
    }
    getOverview() {
        return this.service.getOverview();
    }
    listBalances(query) {
        return this.service.listBalances(query);
    }
    getLowStock() {
        return this.service.getLowStock();
    }
    listMovements(query) {
        return this.service.listMovements(query);
    }
    adjustStock(dto, actor) {
        return this.service.adjustStock(dto, actor);
    }
};
exports.InventoryController = InventoryController;
__decorate([
    (0, common_1.Get)('locations'),
    (0, permissions_decorator_1.RequirePermissions)('inventory:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "listLocations", null);
__decorate([
    (0, common_1.Get)('overview'),
    (0, permissions_decorator_1.RequirePermissions)('inventory:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "getOverview", null);
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.RequirePermissions)('inventory:read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "listBalances", null);
__decorate([
    (0, common_1.Get)('low-stock'),
    (0, permissions_decorator_1.RequirePermissions)('inventory:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "getLowStock", null);
__decorate([
    (0, common_1.Get)('movements'),
    (0, permissions_decorator_1.RequirePermissions)('inventory:read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "listMovements", null);
__decorate([
    (0, common_1.Post)('adjustments'),
    (0, permissions_decorator_1.RequirePermissions)('inventory:adjust'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [StockAdjustmentDto, Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "adjustStock", null);
exports.InventoryController = InventoryController = __decorate([
    (0, swagger_1.ApiTags)('Inventory'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('inventory'),
    __metadata("design:paramtypes", [InventoryService])
], InventoryController);
let InventoryModule = class InventoryModule {
};
exports.InventoryModule = InventoryModule;
exports.InventoryModule = InventoryModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                entities_1.Location,
                entities_1.StockBalance,
                entities_1.StockMovement,
                entities_1.ProductVariant,
            ]),
        ],
        providers: [InventoryService],
        controllers: [InventoryController],
        exports: [InventoryService],
    })
], InventoryModule);
//# sourceMappingURL=inventory.module.js.map