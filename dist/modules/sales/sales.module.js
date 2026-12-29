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
exports.SalesModule = exports.SalesController = exports.SalesService = exports.RecordPaymentDto = exports.CreateSaleDto = exports.SaleItemInputDto = void 0;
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
class SaleItemInputDto {
    variantId;
    quantity;
    unitPrice;
    discountAmount;
}
exports.SaleItemInputDto = SaleItemInputDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], SaleItemInputDto.prototype, "variantId", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], SaleItemInputDto.prototype, "quantity", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], SaleItemInputDto.prototype, "unitPrice", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], SaleItemInputDto.prototype, "discountAmount", void 0);
class CreateSaleDto {
    customerId;
    locationId;
    saleDate;
    discountAmount;
    shippingAmount;
    notes;
    confirmImmediately;
    items;
}
exports.CreateSaleDto = CreateSaleDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateSaleDto.prototype, "customerId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateSaleDto.prototype, "locationId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSaleDto.prototype, "saleDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateSaleDto.prototype, "discountAmount", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateSaleDto.prototype, "shippingAmount", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSaleDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSaleDto.prototype, "confirmImmediately", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => SaleItemInputDto),
    __metadata("design:type", Array)
], CreateSaleDto.prototype, "items", void 0);
class RecordPaymentDto {
    accountId;
    amount;
    method;
    paymentDate;
    reference;
    notes;
    idempotencyKey;
}
exports.RecordPaymentDto = RecordPaymentDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], RecordPaymentDto.prototype, "accountId", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0.01),
    __metadata("design:type", Number)
], RecordPaymentDto.prototype, "amount", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(enums_1.PaymentMethod),
    __metadata("design:type", String)
], RecordPaymentDto.prototype, "method", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RecordPaymentDto.prototype, "paymentDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RecordPaymentDto.prototype, "reference", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RecordPaymentDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RecordPaymentDto.prototype, "idempotencyKey", void 0);
let SalesService = class SalesService {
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
            .createQueryBuilder('s')
            .leftJoinAndSelect('s.customer', 'customer')
            .leftJoinAndSelect('s.items', 'items')
            .leftJoinAndSelect('items.variant', 'variant');
        if (query.search) {
            const s = `%${query.search.trim().toLowerCase()}%`;
            qb.andWhere('(LOWER(s.invoiceNumber) LIKE :s OR LOWER(s.customerNameSnapshot) LIKE :s)', { s });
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
    async findOne(id) {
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
        if (!sale)
            throw new common_1.NotFoundException('Sale/Order not found');
        const payments = await this.dataSource.getRepository(entities_1.Payment).find({
            where: { sourceType: 'SALE', sourceId: id },
            relations: ['account'],
            order: { createdAt: 'DESC' },
        });
        return { ...sale, payments };
    }
    async create(dto, actor) {
        const created = await this.dataSource.transaction(async (manager) => {
            let customerName = 'Walk-in Customer';
            if (dto.customerId) {
                const customer = await manager
                    .getRepository(entities_1.Customer)
                    .findOne({ where: { id: dto.customerId } });
                if (!customer)
                    throw new common_1.NotFoundException('Customer not found');
                customerName = customer.name;
            }
            const location = dto.locationId
                ? await manager.getRepository('locations').findOne({
                    where: { id: dto.locationId },
                })
                : await this.inventory.getDefaultLocation(manager);
            if (!location)
                throw new common_1.NotFoundException('Location not found');
            let subtotal = 0;
            let lineDiscounts = 0;
            let taxTotal = 0;
            const items = [];
            for (const line of dto.items) {
                const variant = await manager.getRepository(entities_1.ProductVariant).findOne({
                    where: { id: line.variantId },
                    relations: ['product'],
                });
                if (!variant)
                    throw new common_1.NotFoundException(`Variant ${line.variantId} not found`);
                const unitPrice = (0, helpers_1.roundMoney)(line.unitPrice !== undefined
                    ? line.unitPrice
                    : parseFloat(variant.sellingPrice));
                const lineBase = (0, helpers_1.roundMoney)(unitPrice * line.quantity);
                const disc = (0, helpers_1.roundMoney)(line.discountAmount ?? 0);
                const taxable = Math.max(0, lineBase - disc);
                const taxRate = parseFloat(variant.product?.taxRate ?? '0');
                const tax = (0, helpers_1.roundMoney)((taxable * taxRate) / 100);
                const lineTotal = (0, helpers_1.roundMoney)(taxable + tax);
                subtotal += lineBase;
                lineDiscounts += disc;
                taxTotal += tax;
                items.push(manager.getRepository(entities_1.SaleItem).create({
                    variantId: variant.id,
                    productNameSnapshot: variant.product?.name ?? variant.sku,
                    skuSnapshot: variant.sku,
                    quantity: line.quantity,
                    unitPrice: (0, helpers_1.toMoneyString)(unitPrice),
                    unitCostSnapshot: variant.costPrice,
                    discountAmount: (0, helpers_1.toMoneyString)(disc),
                    taxRate: (0, helpers_1.toMoneyString)(taxRate),
                    lineTotal: (0, helpers_1.toMoneyString)(lineTotal),
                }));
            }
            const orderDiscount = (0, helpers_1.roundMoney)(dto.discountAmount ?? 0);
            const shipping = (0, helpers_1.roundMoney)(dto.shippingAmount ?? 0);
            const totalDiscount = (0, helpers_1.roundMoney)(lineDiscounts + orderDiscount);
            const preRound = Math.max(0, subtotal - totalDiscount + taxTotal + shipping);
            const roundedTotal = Math.round(preRound);
            const roundingAmount = (0, helpers_1.roundMoney)(roundedTotal - preRound);
            const count = await manager.getRepository(entities_1.Sale).count();
            const sale = manager.getRepository(entities_1.Sale).create({
                invoiceNumber: (0, helpers_1.generateDocNumber)('INV', count + 1),
                customerId: dto.customerId || null,
                customerNameSnapshot: customerName,
                locationId: location.id,
                saleDate: dto.saleDate || new Date().toISOString().slice(0, 10),
                status: enums_1.SaleStatus.DRAFT,
                paymentStatus: enums_1.PaymentStatus.UNPAID,
                stockDeducted: false,
                subtotal: (0, helpers_1.toMoneyString)(subtotal),
                discountAmount: (0, helpers_1.toMoneyString)(totalDiscount),
                taxAmount: (0, helpers_1.toMoneyString)(taxTotal),
                shippingAmount: (0, helpers_1.toMoneyString)(shipping),
                roundingAmount: (0, helpers_1.toMoneyString)(roundingAmount),
                totalAmount: (0, helpers_1.toMoneyString)(roundedTotal),
                paidAmount: '0.00',
                notes: dto.notes || null,
                createdById: actor.id,
                items,
            });
            const saved = await manager.getRepository(entities_1.Sale).save(sale);
            await this.audit.log({
                actor,
                action: 'CREATE',
                entity: 'Sale',
                entityId: saved.id,
                metadata: {
                    invoiceNumber: saved.invoiceNumber,
                    totalAmount: roundedTotal,
                },
            }, manager);
            return saved;
        });
        if (dto.confirmImmediately) {
            return this.confirmSale(created.id, undefined, actor);
        }
        return this.findOne(created.id);
    }
    async confirmSale(saleId, idempotencyKey, actor) {
        return this.dataSource.transaction(async (manager) => {
            if (idempotencyKey) {
                const existing = await manager
                    .getRepository(entities_1.Sale)
                    .findOne({ where: { confirmIdempotencyKey: idempotencyKey } });
                if (existing)
                    return existing;
            }
            const sale = await manager
                .getRepository(entities_1.Sale)
                .createQueryBuilder('s')
                .setLock('pessimistic_write')
                .leftJoinAndSelect('s.items', 'items')
                .where('s.id = :id', { id: saleId })
                .getOne();
            if (!sale)
                throw new common_1.NotFoundException('Sale not found');
            if (sale.status === enums_1.SaleStatus.CANCELLED) {
                throw new common_1.BadRequestException('Cannot confirm a cancelled sale');
            }
            if (sale.stockDeducted) {
                return sale;
            }
            for (const item of sale.items) {
                await this.inventory.applyStockChange(manager, {
                    variantId: item.variantId,
                    locationId: sale.locationId,
                    quantityDelta: -item.quantity,
                    type: enums_1.StockMovementType.SALE,
                    referenceType: 'SALE',
                    referenceId: sale.id,
                    reason: `Sale confirmed: ${sale.invoiceNumber}`,
                    actorId: actor.id,
                });
            }
            sale.stockDeducted = true;
            sale.status = enums_1.SaleStatus.CONFIRMED;
            sale.confirmIdempotencyKey = idempotencyKey || null;
            const saved = await manager.getRepository(entities_1.Sale).save(sale);
            await this.audit.log({
                actor,
                action: 'CONFIRM_SALE',
                entity: 'Sale',
                entityId: sale.id,
                metadata: { invoiceNumber: sale.invoiceNumber },
            }, manager);
            await this.audit.notify({
                title: 'New Order Confirmed',
                message: `${sale.invoiceNumber} for ${sale.customerNameSnapshot} (₹${sale.totalAmount}) confirmed.`,
                type: 'ORDER',
                link: '/sales',
            }, manager);
            return saved;
        });
    }
    async updateStatus(id, status, actor) {
        if (status === enums_1.SaleStatus.CONFIRMED) {
            return this.confirmSale(id, undefined, actor);
        }
        return this.dataSource.transaction(async (manager) => {
            const sale = await manager.getRepository(entities_1.Sale).findOne({
                where: { id },
                relations: ['items'],
            });
            if (!sale)
                throw new common_1.NotFoundException('Sale not found');
            if (sale.status === enums_1.SaleStatus.CANCELLED &&
                status !== enums_1.SaleStatus.CANCELLED) {
                throw new common_1.BadRequestException('Cannot reopen a cancelled order');
            }
            if (status === enums_1.SaleStatus.CANCELLED && sale.stockDeducted) {
                for (const item of sale.items) {
                    await this.inventory.applyStockChange(manager, {
                        variantId: item.variantId,
                        locationId: sale.locationId,
                        quantityDelta: item.quantity,
                        type: enums_1.StockMovementType.ADJUSTMENT,
                        referenceType: 'SALE_CANCEL',
                        referenceId: sale.id,
                        reason: `Order cancelled: ${sale.invoiceNumber}`,
                        actorId: actor.id,
                    });
                }
                sale.stockDeducted = false;
            }
            sale.status = status;
            const saved = await manager.getRepository(entities_1.Sale).save(sale);
            await this.audit.log({
                actor,
                action: 'STATUS_CHANGE',
                entity: 'Sale',
                entityId: sale.id,
                metadata: { invoiceNumber: sale.invoiceNumber, status },
            }, manager);
            return saved;
        });
    }
    async recordPayment(saleId, dto, actor) {
        return this.dataSource.transaction(async (manager) => {
            if (dto.idempotencyKey) {
                const existing = await manager
                    .getRepository(entities_1.Payment)
                    .findOne({ where: { idempotencyKey: dto.idempotencyKey } });
                if (existing)
                    return existing;
            }
            const sale = await manager
                .getRepository(entities_1.Sale)
                .createQueryBuilder('s')
                .setLock('pessimistic_write')
                .where('s.id = :id', { id: saleId })
                .getOne();
            if (!sale)
                throw new common_1.NotFoundException('Sale not found');
            const account = await manager
                .getRepository(entities_1.Account)
                .createQueryBuilder('a')
                .setLock('pessimistic_write')
                .where('a.id = :id', { id: dto.accountId })
                .getOne();
            if (!account)
                throw new common_1.NotFoundException('Account not found');
            const due = (0, helpers_1.roundMoney)(parseFloat(sale.totalAmount) - parseFloat(sale.paidAmount));
            if (dto.amount > due + 0.001) {
                throw new common_1.BadRequestException(`Payment amount (${dto.amount}) exceeds balance due (${due})`);
            }
            const pCount = await manager.getRepository(entities_1.Payment).count();
            const payment = await manager.getRepository(entities_1.Payment).save(manager.getRepository(entities_1.Payment).create({
                paymentNumber: (0, helpers_1.generateDocNumber)('RCP', pCount + 1),
                direction: enums_1.PaymentDirection.IN,
                sourceType: 'SALE',
                sourceId: sale.id,
                accountId: account.id,
                amount: (0, helpers_1.toMoneyString)(dto.amount),
                method: dto.method,
                paymentDate: dto.paymentDate || new Date().toISOString().slice(0, 10),
                reference: dto.reference || null,
                notes: dto.notes || null,
                idempotencyKey: dto.idempotencyKey || null,
                createdById: actor.id,
            }));
            const newPaid = (0, helpers_1.roundMoney)(parseFloat(sale.paidAmount) + dto.amount);
            sale.paidAmount = (0, helpers_1.toMoneyString)(newPaid);
            sale.paymentStatus =
                newPaid >= parseFloat(sale.totalAmount) - 0.001
                    ? enums_1.PaymentStatus.PAID
                    : enums_1.PaymentStatus.PARTIAL;
            await manager.getRepository(entities_1.Sale).save(sale);
            const newBal = (0, helpers_1.roundMoney)(parseFloat(account.balance) + dto.amount);
            account.balance = (0, helpers_1.toMoneyString)(newBal);
            await manager.getRepository(entities_1.Account).save(account);
            await manager.getRepository(entities_1.AccountTransaction).save(manager.getRepository(entities_1.AccountTransaction).create({
                accountId: account.id,
                type: enums_1.TransactionType.INCOME,
                amount: (0, helpers_1.toMoneyString)(dto.amount),
                balanceAfter: (0, helpers_1.toMoneyString)(newBal),
                sourceType: 'SALE_PAYMENT',
                sourceId: payment.id,
                description: `Payment received for ${sale.invoiceNumber}`,
                actorId: actor.id,
            }));
            await this.audit.log({
                actor,
                action: 'PAYMENT_RECEIVED',
                entity: 'Sale',
                entityId: sale.id,
                metadata: {
                    invoiceNumber: sale.invoiceNumber,
                    paymentNumber: payment.paymentNumber,
                    amount: dto.amount,
                },
            }, manager);
            await this.audit.notify({
                title: 'Payment Received',
                message: `₹${(0, helpers_1.toMoneyString)(dto.amount)} received for ${sale.invoiceNumber}.`,
                type: 'PAYMENT',
                link: '/accounts',
            }, manager);
            return payment;
        });
    }
};
exports.SalesService = SalesService;
exports.SalesService = SalesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Sale)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        inventory_module_1.InventoryService,
        typeorm_2.DataSource,
        audit_module_1.AuditService])
], SalesService);
let SalesController = class SalesController {
    service;
    constructor(service) {
        this.service = service;
    }
    list(query) {
        return this.service.list(query);
    }
    findOne(id) {
        return this.service.findOne(id);
    }
    create(dto, actor) {
        return this.service.create(dto, actor);
    }
    confirm(id, idempotencyKey, actor) {
        return this.service.confirmSale(id, idempotencyKey, actor);
    }
    updateStatus(id, status, actor) {
        return this.service.updateStatus(id, status, actor);
    }
    recordPayment(id, dto, actor) {
        return this.service.recordPayment(id, dto, actor);
    }
};
exports.SalesController = SalesController;
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.RequirePermissions)('sales:read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [helpers_1.PaginationQueryDto]),
    __metadata("design:returntype", void 0)
], SalesController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('sales:read'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SalesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, permissions_decorator_1.RequirePermissions)('sales:write'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateSaleDto, Object]),
    __metadata("design:returntype", void 0)
], SalesController.prototype, "create", null);
__decorate([
    (0, common_1.Post)(':id/confirm'),
    (0, permissions_decorator_1.RequirePermissions)('sales:confirm'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('idempotencyKey')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], SalesController.prototype, "confirm", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    (0, permissions_decorator_1.RequirePermissions)('sales:write'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('status')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], SalesController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Post)(':id/payments'),
    (0, permissions_decorator_1.RequirePermissions)('payments:write'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, RecordPaymentDto, Object]),
    __metadata("design:returntype", void 0)
], SalesController.prototype, "recordPayment", null);
exports.SalesController = SalesController = __decorate([
    (0, swagger_1.ApiTags)('Sales & Orders'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('sales'),
    __metadata("design:paramtypes", [SalesService])
], SalesController);
let SalesModule = class SalesModule {
};
exports.SalesModule = SalesModule;
exports.SalesModule = SalesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                entities_1.Sale,
                entities_1.SaleItem,
                entities_1.Customer,
                entities_1.ProductVariant,
                entities_1.Account,
                entities_1.Payment,
                entities_1.AccountTransaction,
            ]),
            inventory_module_1.InventoryModule,
        ],
        providers: [SalesService],
        controllers: [SalesController],
        exports: [SalesService],
    })
], SalesModule);
//# sourceMappingURL=sales.module.js.map