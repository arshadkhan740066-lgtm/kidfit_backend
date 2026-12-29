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
exports.PurchasesModule = exports.PurchasesController = exports.PurchasesService = exports.PurchasePaymentDto = exports.CreateGoodsReceiptDto = exports.ReceiptItemInputDto = exports.CreatePurchaseDto = exports.PurchaseItemInputDto = void 0;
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
class PurchaseItemInputDto {
    variantId;
    orderedQty;
    unitCost;
    discountAmount;
    taxRate;
}
exports.PurchaseItemInputDto = PurchaseItemInputDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], PurchaseItemInputDto.prototype, "variantId", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], PurchaseItemInputDto.prototype, "orderedQty", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], PurchaseItemInputDto.prototype, "unitCost", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], PurchaseItemInputDto.prototype, "discountAmount", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], PurchaseItemInputDto.prototype, "taxRate", void 0);
class CreatePurchaseDto {
    supplierId;
    locationId;
    orderDate;
    expectedDate;
    dueDate;
    supplierInvoiceRef;
    notes;
    status;
    items;
}
exports.CreatePurchaseDto = CreatePurchaseDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreatePurchaseDto.prototype, "supplierId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreatePurchaseDto.prototype, "locationId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePurchaseDto.prototype, "orderDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePurchaseDto.prototype, "expectedDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePurchaseDto.prototype, "dueDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePurchaseDto.prototype, "supplierInvoiceRef", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePurchaseDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.PurchaseStatus),
    __metadata("design:type", String)
], CreatePurchaseDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => PurchaseItemInputDto),
    __metadata("design:type", Array)
], CreatePurchaseDto.prototype, "items", void 0);
class ReceiptItemInputDto {
    purchaseItemId;
    receivedQty;
    damagedQty;
    notes;
}
exports.ReceiptItemInputDto = ReceiptItemInputDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], ReceiptItemInputDto.prototype, "purchaseItemId", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], ReceiptItemInputDto.prototype, "receivedQty", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], ReceiptItemInputDto.prototype, "damagedQty", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ReceiptItemInputDto.prototype, "notes", void 0);
class CreateGoodsReceiptDto {
    idempotencyKey;
    notes;
    items;
}
exports.CreateGoodsReceiptDto = CreateGoodsReceiptDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateGoodsReceiptDto.prototype, "idempotencyKey", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateGoodsReceiptDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ReceiptItemInputDto),
    __metadata("design:type", Array)
], CreateGoodsReceiptDto.prototype, "items", void 0);
class PurchasePaymentDto {
    accountId;
    amount;
    method;
    paymentDate;
    reference;
    notes;
    idempotencyKey;
}
exports.PurchasePaymentDto = PurchasePaymentDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], PurchasePaymentDto.prototype, "accountId", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0.01),
    __metadata("design:type", Number)
], PurchasePaymentDto.prototype, "amount", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(enums_1.PaymentMethod),
    __metadata("design:type", String)
], PurchasePaymentDto.prototype, "method", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PurchasePaymentDto.prototype, "paymentDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PurchasePaymentDto.prototype, "reference", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PurchasePaymentDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PurchasePaymentDto.prototype, "idempotencyKey", void 0);
let PurchasesService = class PurchasesService {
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
            .createQueryBuilder('p')
            .leftJoinAndSelect('p.supplier', 'supplier')
            .leftJoinAndSelect('p.location', 'location')
            .leftJoinAndSelect('p.items', 'items')
            .leftJoinAndSelect('items.variant', 'variant')
            .leftJoinAndSelect('variant.product', 'product');
        if (query.search) {
            const s = `%${query.search.trim().toLowerCase()}%`;
            qb.andWhere('(LOWER(p.poNumber) LIKE :s OR LOWER(supplier.businessName) LIKE :s)', { s });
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
    async findOne(id) {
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
        if (!po)
            throw new common_1.NotFoundException('Purchase order not found');
        return po;
    }
    async create(dto, actor) {
        return this.dataSource.transaction(async (manager) => {
            const supplier = await manager
                .getRepository(entities_1.Supplier)
                .findOne({ where: { id: dto.supplierId } });
            if (!supplier)
                throw new common_1.NotFoundException('Supplier not found');
            const location = dto.locationId
                ? await manager
                    .getRepository(entities_1.Purchase)
                    .manager.getRepository('locations')
                    .findOne({ where: { id: dto.locationId } })
                : await this.inventory.getDefaultLocation(manager);
            if (!location)
                throw new common_1.NotFoundException('Location not found');
            let subtotal = 0;
            let totalDiscount = 0;
            let totalTax = 0;
            const items = [];
            for (const line of dto.items) {
                const variant = await manager
                    .getRepository(entities_1.ProductVariant)
                    .findOne({ where: { id: line.variantId } });
                if (!variant)
                    throw new common_1.NotFoundException(`Variant ${line.variantId} not found`);
                const base = (0, helpers_1.roundMoney)(line.orderedQty * line.unitCost);
                const disc = (0, helpers_1.roundMoney)(line.discountAmount ?? 0);
                const taxable = Math.max(0, base - disc);
                const taxRate = line.taxRate ?? 0;
                const tax = (0, helpers_1.roundMoney)((taxable * taxRate) / 100);
                const lineTotal = (0, helpers_1.roundMoney)(taxable + tax);
                subtotal += base;
                totalDiscount += disc;
                totalTax += tax;
                items.push(manager.getRepository(entities_1.PurchaseItem).create({
                    variantId: variant.id,
                    orderedQty: line.orderedQty,
                    receivedQty: 0,
                    damagedQty: 0,
                    unitCost: (0, helpers_1.toMoneyString)(line.unitCost),
                    discountAmount: (0, helpers_1.toMoneyString)(disc),
                    taxRate: (0, helpers_1.toMoneyString)(taxRate),
                    lineTotal: (0, helpers_1.toMoneyString)(lineTotal),
                }));
            }
            const totalAmount = (0, helpers_1.roundMoney)(subtotal - totalDiscount + totalTax);
            const count = await manager.getRepository(entities_1.Purchase).count();
            const po = manager.getRepository(entities_1.Purchase).create({
                poNumber: (0, helpers_1.generateDocNumber)('PO', count + 1),
                supplierId: supplier.id,
                locationId: location.id,
                orderDate: dto.orderDate || new Date().toISOString().slice(0, 10),
                expectedDate: dto.expectedDate || null,
                dueDate: dto.dueDate || null,
                status: dto.status ?? enums_1.PurchaseStatus.ORDERED,
                paymentStatus: enums_1.PaymentStatus.UNPAID,
                subtotal: (0, helpers_1.toMoneyString)(subtotal),
                discountAmount: (0, helpers_1.toMoneyString)(totalDiscount),
                taxAmount: (0, helpers_1.toMoneyString)(totalTax),
                totalAmount: (0, helpers_1.toMoneyString)(totalAmount),
                paidAmount: '0.00',
                supplierInvoiceRef: dto.supplierInvoiceRef || null,
                notes: dto.notes || null,
                createdById: actor.id,
                items,
            });
            const saved = await manager.getRepository(entities_1.Purchase).save(po);
            await this.audit.log({
                actor,
                action: 'CREATE',
                entity: 'Purchase',
                entityId: saved.id,
                metadata: { poNumber: saved.poNumber, totalAmount },
            }, manager);
            return saved;
        });
    }
    async updateStatus(id, status, actor) {
        const po = await this.repo.findOne({ where: { id } });
        if (!po)
            throw new common_1.NotFoundException('Purchase order not found');
        if (po.status === enums_1.PurchaseStatus.RECEIVED && status !== enums_1.PurchaseStatus.RECEIVED) {
            throw new common_1.BadRequestException('Cannot change status of a fully received PO');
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
    async receiveGoods(purchaseId, dto, actor) {
        return this.dataSource.transaction(async (manager) => {
            if (dto.idempotencyKey) {
                const existing = await manager
                    .getRepository(entities_1.GoodsReceipt)
                    .findOne({ where: { idempotencyKey: dto.idempotencyKey } });
                if (existing) {
                    return this.findOne(purchaseId);
                }
            }
            const po = await manager.getRepository(entities_1.Purchase).findOne({
                where: { id: purchaseId },
                relations: ['items'],
            });
            if (!po)
                throw new common_1.NotFoundException('Purchase order not found');
            if (po.status === enums_1.PurchaseStatus.CANCELLED ||
                po.status === enums_1.PurchaseStatus.RECEIVED) {
                throw new common_1.BadRequestException(`Cannot receive goods for PO in status ${po.status}`);
            }
            const receiptItems = [];
            let anyReceived = false;
            for (const line of dto.items) {
                const poItem = po.items.find((i) => i.id === line.purchaseItemId);
                if (!poItem) {
                    throw new common_1.BadRequestException(`Purchase item ${line.purchaseItemId} not found on PO`);
                }
                const remaining = poItem.orderedQty - poItem.receivedQty - poItem.damagedQty;
                const damaged = line.damagedQty ?? 0;
                if (line.receivedQty + damaged > remaining) {
                    throw new common_1.BadRequestException(`Cannot receive ${line.receivedQty + damaged} units (only ${remaining} remaining)`);
                }
                if (line.receivedQty === 0 && damaged === 0)
                    continue;
                anyReceived = true;
                poItem.receivedQty += line.receivedQty;
                poItem.damagedQty += damaged;
                await manager.getRepository(entities_1.PurchaseItem).save(poItem);
                if (line.receivedQty > 0) {
                    await this.inventory.applyStockChange(manager, {
                        variantId: poItem.variantId,
                        locationId: po.locationId,
                        quantityDelta: line.receivedQty,
                        type: enums_1.StockMovementType.PURCHASE_RECEIPT,
                        referenceType: 'PURCHASE',
                        referenceId: po.id,
                        reason: `Goods receipt for ${po.poNumber}`,
                        actorId: actor.id,
                    });
                }
                receiptItems.push(manager.getRepository(entities_1.ReceiptItem).create({
                    purchaseItemId: poItem.id,
                    variantId: poItem.variantId,
                    receivedQty: line.receivedQty,
                    damagedQty: damaged,
                    notes: line.notes || null,
                }));
            }
            if (!anyReceived) {
                throw new common_1.BadRequestException('No quantities specified to receive');
            }
            const rCount = await manager.getRepository(entities_1.GoodsReceipt).count();
            const receipt = manager.getRepository(entities_1.GoodsReceipt).create({
                receiptNumber: (0, helpers_1.generateDocNumber)('GRN', rCount + 1),
                purchaseId: po.id,
                idempotencyKey: dto.idempotencyKey || null,
                notes: dto.notes || null,
                receivedById: actor.id,
                items: receiptItems,
            });
            await manager.getRepository(entities_1.GoodsReceipt).save(receipt);
            const allComplete = po.items.every((i) => i.receivedQty + i.damagedQty >= i.orderedQty);
            po.status = allComplete
                ? enums_1.PurchaseStatus.RECEIVED
                : enums_1.PurchaseStatus.PARTIALLY_RECEIVED;
            await manager.getRepository(entities_1.Purchase).save(po);
            await this.audit.log({
                actor,
                action: 'GOODS_RECEIPT',
                entity: 'Purchase',
                entityId: po.id,
                metadata: {
                    poNumber: po.poNumber,
                    receiptNumber: receipt.receiptNumber,
                    status: po.status,
                },
            }, manager);
            await this.audit.notify({
                title: 'Purchase Received',
                message: `Goods receipt ${receipt.receiptNumber} recorded for ${po.poNumber}.`,
                type: 'ORDER',
                link: '/purchases',
            }, manager);
            return { receipt, purchase: po };
        });
    }
    async recordPayment(purchaseId, dto, actor) {
        return this.dataSource.transaction(async (manager) => {
            if (dto.idempotencyKey) {
                const existing = await manager
                    .getRepository(entities_1.Payment)
                    .findOne({ where: { idempotencyKey: dto.idempotencyKey } });
                if (existing)
                    return existing;
            }
            const po = await manager
                .getRepository(entities_1.Purchase)
                .createQueryBuilder('p')
                .setLock('pessimistic_write')
                .where('p.id = :id', { id: purchaseId })
                .getOne();
            if (!po)
                throw new common_1.NotFoundException('Purchase order not found');
            const account = await manager
                .getRepository(entities_1.Account)
                .createQueryBuilder('a')
                .setLock('pessimistic_write')
                .where('a.id = :id', { id: dto.accountId })
                .getOne();
            if (!account)
                throw new common_1.NotFoundException('Account not found');
            const due = (0, helpers_1.roundMoney)(parseFloat(po.totalAmount) - parseFloat(po.paidAmount));
            if (dto.amount > due + 0.001) {
                throw new common_1.BadRequestException(`Payment amount (${dto.amount}) exceeds balance due (${due})`);
            }
            const pCount = await manager.getRepository(entities_1.Payment).count();
            const payment = await manager.getRepository(entities_1.Payment).save(manager.getRepository(entities_1.Payment).create({
                paymentNumber: (0, helpers_1.generateDocNumber)('PAY', pCount + 1),
                direction: enums_1.PaymentDirection.OUT,
                sourceType: 'PURCHASE',
                sourceId: po.id,
                accountId: account.id,
                amount: (0, helpers_1.toMoneyString)(dto.amount),
                method: dto.method,
                paymentDate: dto.paymentDate || new Date().toISOString().slice(0, 10),
                reference: dto.reference || null,
                notes: dto.notes || null,
                idempotencyKey: dto.idempotencyKey || null,
                createdById: actor.id,
            }));
            const newPaid = (0, helpers_1.roundMoney)(parseFloat(po.paidAmount) + dto.amount);
            po.paidAmount = (0, helpers_1.toMoneyString)(newPaid);
            po.paymentStatus =
                newPaid >= parseFloat(po.totalAmount) - 0.001
                    ? enums_1.PaymentStatus.PAID
                    : enums_1.PaymentStatus.PARTIAL;
            await manager.getRepository(entities_1.Purchase).save(po);
            const newBal = (0, helpers_1.roundMoney)(parseFloat(account.balance) - dto.amount);
            account.balance = (0, helpers_1.toMoneyString)(newBal);
            await manager.getRepository(entities_1.Account).save(account);
            await manager.getRepository(entities_1.AccountTransaction).save(manager.getRepository(entities_1.AccountTransaction).create({
                accountId: account.id,
                type: enums_1.TransactionType.EXPENSE,
                amount: (0, helpers_1.toMoneyString)(-dto.amount),
                balanceAfter: (0, helpers_1.toMoneyString)(newBal),
                sourceType: 'PURCHASE_PAYMENT',
                sourceId: payment.id,
                description: `Supplier payment for ${po.poNumber}`,
                actorId: actor.id,
            }));
            await this.audit.log({
                actor,
                action: 'PURCHASE_PAYMENT',
                entity: 'Purchase',
                entityId: po.id,
                metadata: { paymentNumber: payment.paymentNumber, amount: dto.amount },
            }, manager);
            return payment;
        });
    }
};
exports.PurchasesService = PurchasesService;
exports.PurchasesService = PurchasesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Purchase)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        inventory_module_1.InventoryService,
        typeorm_2.DataSource,
        audit_module_1.AuditService])
], PurchasesService);
let PurchasesController = class PurchasesController {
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
    updateStatus(id, status, actor) {
        return this.service.updateStatus(id, status, actor);
    }
    receiveGoods(id, dto, actor) {
        return this.service.receiveGoods(id, dto, actor);
    }
    recordPayment(id, dto, actor) {
        return this.service.recordPayment(id, dto, actor);
    }
};
exports.PurchasesController = PurchasesController;
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.RequirePermissions)('purchases:read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [helpers_1.PaginationQueryDto]),
    __metadata("design:returntype", void 0)
], PurchasesController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('purchases:read'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PurchasesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, permissions_decorator_1.RequirePermissions)('purchases:write'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreatePurchaseDto, Object]),
    __metadata("design:returntype", void 0)
], PurchasesController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    (0, permissions_decorator_1.RequirePermissions)('purchases:write'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('status')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], PurchasesController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Post)(':id/receipts'),
    (0, permissions_decorator_1.RequirePermissions)('purchases:receive'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateGoodsReceiptDto, Object]),
    __metadata("design:returntype", void 0)
], PurchasesController.prototype, "receiveGoods", null);
__decorate([
    (0, common_1.Post)(':id/payments'),
    (0, permissions_decorator_1.RequirePermissions)('payments:write'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, PurchasePaymentDto, Object]),
    __metadata("design:returntype", void 0)
], PurchasesController.prototype, "recordPayment", null);
exports.PurchasesController = PurchasesController = __decorate([
    (0, swagger_1.ApiTags)('Purchases'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('purchases'),
    __metadata("design:paramtypes", [PurchasesService])
], PurchasesController);
let PurchasesModule = class PurchasesModule {
};
exports.PurchasesModule = PurchasesModule;
exports.PurchasesModule = PurchasesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                entities_1.Purchase,
                entities_1.PurchaseItem,
                entities_1.GoodsReceipt,
                entities_1.ReceiptItem,
                entities_1.Supplier,
                entities_1.ProductVariant,
                entities_1.Account,
                entities_1.Payment,
                entities_1.AccountTransaction,
            ]),
            inventory_module_1.InventoryModule,
        ],
        providers: [PurchasesService],
        controllers: [PurchasesController],
        exports: [PurchasesService],
    })
], PurchasesModule);
//# sourceMappingURL=purchases.module.js.map