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
exports.ReturnsModule = exports.ReturnsController = exports.ReturnsService = exports.CreateReturnDto = exports.ReturnItemInputDto = void 0;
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
const inventory_module_1 = require("../inventory/inventory.module");
class ReturnItemInputDto {
    saleItemId;
    quantity;
    condition;
    exchangeVariantId;
}
exports.ReturnItemInputDto = ReturnItemInputDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], ReturnItemInputDto.prototype, "saleItemId", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], ReturnItemInputDto.prototype, "quantity", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ReturnItemInputDto.prototype, "condition", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], ReturnItemInputDto.prototype, "exchangeVariantId", void 0);
class CreateReturnDto {
    saleId;
    reason;
    disposition;
    inspected;
    refundAccountId;
    refundAmount;
    notes;
    items;
}
exports.CreateReturnDto = CreateReturnDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateReturnDto.prototype, "saleId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateReturnDto.prototype, "reason", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(enums_1.ReturnDisposition),
    __metadata("design:type", String)
], CreateReturnDto.prototype, "disposition", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateReturnDto.prototype, "inspected", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateReturnDto.prototype, "refundAccountId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateReturnDto.prototype, "refundAmount", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateReturnDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ReturnItemInputDto),
    __metadata("design:type", Array)
], CreateReturnDto.prototype, "items", void 0);
let ReturnsService = class ReturnsService {
    repo;
    inventory;
    dataSource;
    audit;
    constructor(repo, inventory, dataSource, audit) {
        this.repo = repo;
        this.inventory = inventory;
        this.dataSource = dataSource;
        this.audit = audit;
    }
    async list(query) {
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
            qb.andWhere('(LOWER(r.returnNumber) LIKE :s OR LOWER(sale.invoiceNumber) LIKE :s)', { s });
        }
        qb.orderBy('r.createdAt', 'DESC');
        const [items, total] = await qb
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();
        return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    async create(dto, actor) {
        return this.dataSource.transaction(async (manager) => {
            const sale = await manager.getRepository(entities_1.Sale).findOne({
                where: { id: dto.saleId },
                relations: ['items'],
            });
            if (!sale)
                throw new common_1.NotFoundException('Original sale not found');
            let calculatedRefund = 0;
            let exchangeDiff = 0;
            const returnItems = [];
            for (const line of dto.items) {
                const saleItem = sale.items.find((i) => i.id === line.saleItemId);
                if (!saleItem) {
                    throw new common_1.BadRequestException(`Sale item ${line.saleItemId} does not belong to this sale`);
                }
                if (line.quantity > saleItem.quantity) {
                    throw new common_1.BadRequestException(`Return qty (${line.quantity}) exceeds sold qty (${saleItem.quantity})`);
                }
                const itemRefund = (0, helpers_1.roundMoney)((parseFloat(saleItem.lineTotal) / saleItem.quantity) * line.quantity);
                let restocked = false;
                if (dto.inspected &&
                    line.condition.toUpperCase() === 'SELLABLE' &&
                    dto.disposition !== enums_1.ReturnDisposition.DAMAGED) {
                    await this.inventory.applyStockChange(manager, {
                        variantId: saleItem.variantId,
                        locationId: sale.locationId,
                        quantityDelta: line.quantity,
                        type: enums_1.StockMovementType.CUSTOMER_RETURN,
                        referenceType: 'RETURN',
                        reason: `Customer return restock (${dto.reason})`,
                        actorId: actor.id,
                    });
                    restocked = true;
                }
                if (dto.disposition === enums_1.ReturnDisposition.EXCHANGE &&
                    line.exchangeVariantId) {
                    const exVar = await manager
                        .getRepository(entities_1.ProductVariant)
                        .findOne({ where: { id: line.exchangeVariantId } });
                    if (!exVar)
                        throw new common_1.NotFoundException('Exchange variant not found');
                    await this.inventory.applyStockChange(manager, {
                        variantId: exVar.id,
                        locationId: sale.locationId,
                        quantityDelta: -line.quantity,
                        type: enums_1.StockMovementType.SALE,
                        referenceType: 'EXCHANGE',
                        reason: `Exchange replacement for ${sale.invoiceNumber}`,
                        actorId: actor.id,
                    });
                    const exPrice = parseFloat(exVar.sellingPrice) * line.quantity;
                    exchangeDiff += (0, helpers_1.roundMoney)(exPrice - itemRefund);
                }
                else {
                    calculatedRefund += itemRefund;
                }
                returnItems.push(manager.getRepository(entities_1.ReturnItem).create({
                    saleItemId: saleItem.id,
                    variantId: saleItem.variantId,
                    exchangeVariantId: line.exchangeVariantId || null,
                    quantity: line.quantity,
                    condition: line.condition.toUpperCase(),
                    restocked,
                    refundAmount: (0, helpers_1.toMoneyString)(itemRefund),
                }));
            }
            const finalRefund = dto.refundAmount !== undefined
                ? (0, helpers_1.roundMoney)(dto.refundAmount)
                : (0, helpers_1.roundMoney)(calculatedRefund);
            const count = await manager.getRepository(entities_1.ReturnRecord).count();
            const record = await manager.getRepository(entities_1.ReturnRecord).save(manager.getRepository(entities_1.ReturnRecord).create({
                returnNumber: (0, helpers_1.generateDocNumber)('RET', count + 1),
                saleId: sale.id,
                reason: dto.reason,
                disposition: dto.disposition,
                refundAmount: (0, helpers_1.toMoneyString)(finalRefund),
                exchangeDifference: (0, helpers_1.toMoneyString)(exchangeDiff),
                inspected: dto.inspected ?? false,
                notes: dto.notes || null,
                createdById: actor.id,
                items: returnItems,
            }));
            if (finalRefund > 0 && dto.refundAccountId) {
                const account = await manager
                    .getRepository(entities_1.Account)
                    .createQueryBuilder('a')
                    .setLock('pessimistic_write')
                    .where('a.id = :id', { id: dto.refundAccountId })
                    .getOne();
                if (!account)
                    throw new common_1.NotFoundException('Refund account not found');
                const newBal = (0, helpers_1.roundMoney)(parseFloat(account.balance) - finalRefund);
                account.balance = (0, helpers_1.toMoneyString)(newBal);
                await manager.getRepository(entities_1.Account).save(account);
                await manager.getRepository(entities_1.AccountTransaction).save(manager.getRepository(entities_1.AccountTransaction).create({
                    accountId: account.id,
                    type: enums_1.TransactionType.REFUND,
                    amount: (0, helpers_1.toMoneyString)(-finalRefund),
                    balanceAfter: (0, helpers_1.toMoneyString)(newBal),
                    sourceType: 'RETURN_REFUND',
                    sourceId: record.id,
                    description: `Refund for return ${record.returnNumber} (${sale.invoiceNumber})`,
                    actorId: actor.id,
                }));
            }
            sale.status = enums_1.SaleStatus.RETURNED;
            await manager.getRepository(entities_1.Sale).save(sale);
            await this.audit.log({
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
            }, manager);
            return record;
        });
    }
};
exports.ReturnsService = ReturnsService;
exports.ReturnsService = ReturnsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.ReturnRecord)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        inventory_module_1.InventoryService,
        typeorm_2.DataSource,
        audit_module_1.AuditService])
], ReturnsService);
let ReturnsController = class ReturnsController {
    service;
    constructor(service) {
        this.service = service;
    }
    list(query) {
        return this.service.list(query);
    }
    create(dto, actor) {
        return this.service.create(dto, actor);
    }
};
exports.ReturnsController = ReturnsController;
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.RequirePermissions)('returns:read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [helpers_1.PaginationQueryDto]),
    __metadata("design:returntype", void 0)
], ReturnsController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, permissions_decorator_1.RequirePermissions)('returns:write'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateReturnDto, Object]),
    __metadata("design:returntype", void 0)
], ReturnsController.prototype, "create", null);
exports.ReturnsController = ReturnsController = __decorate([
    (0, swagger_1.ApiTags)('Returns & Exchanges'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('returns'),
    __metadata("design:paramtypes", [ReturnsService])
], ReturnsController);
let ReturnsModule = class ReturnsModule {
};
exports.ReturnsModule = ReturnsModule;
exports.ReturnsModule = ReturnsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                entities_1.ReturnRecord,
                entities_1.ReturnItem,
                entities_1.Sale,
                entities_1.SaleItem,
                entities_1.ProductVariant,
                entities_1.Account,
                entities_1.AccountTransaction,
            ]),
            inventory_module_1.InventoryModule,
        ],
        providers: [ReturnsService],
        controllers: [ReturnsController],
    })
], ReturnsModule);
//# sourceMappingURL=returns.module.js.map