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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReceiptItem = exports.GoodsReceipt = exports.PurchaseItem = exports.Purchase = void 0;
const typeorm_1 = require("typeorm");
const enums_1 = require("../../common/enums");
const party_entity_1 = require("./party.entity");
const product_entity_1 = require("./product.entity");
const inventory_entity_1 = require("./inventory.entity");
const auth_entity_1 = require("./auth.entity");
let Purchase = class Purchase {
    id;
    poNumber;
    supplier;
    supplierId;
    location;
    locationId;
    orderDate;
    expectedDate;
    dueDate;
    status;
    paymentStatus;
    subtotal;
    discountAmount;
    taxAmount;
    totalAmount;
    paidAmount;
    supplierInvoiceRef;
    notes;
    createdBy;
    createdById;
    items;
    receipts;
    createdAt;
    updatedAt;
};
exports.Purchase = Purchase;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Purchase.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Index)({ unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, unique: true }),
    __metadata("design:type", String)
], Purchase.prototype, "poNumber", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => party_entity_1.Supplier, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'supplier_id' }),
    __metadata("design:type", party_entity_1.Supplier)
], Purchase.prototype, "supplier", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'supplier_id', type: 'uuid' }),
    __metadata("design:type", String)
], Purchase.prototype, "supplierId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => inventory_entity_1.Location, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'location_id' }),
    __metadata("design:type", inventory_entity_1.Location)
], Purchase.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'location_id', type: 'uuid' }),
    __metadata("design:type", String)
], Purchase.prototype, "locationId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date' }),
    __metadata("design:type", String)
], Purchase.prototype, "orderDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date', nullable: true }),
    __metadata("design:type", Object)
], Purchase.prototype, "expectedDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date', nullable: true }),
    __metadata("design:type", Object)
], Purchase.prototype, "dueDate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.PurchaseStatus,
        default: enums_1.PurchaseStatus.DRAFT,
    }),
    __metadata("design:type", String)
], Purchase.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.PaymentStatus,
        default: enums_1.PaymentStatus.UNPAID,
    }),
    __metadata("design:type", String)
], Purchase.prototype, "paymentStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], Purchase.prototype, "subtotal", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], Purchase.prototype, "discountAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], Purchase.prototype, "taxAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], Purchase.prototype, "totalAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], Purchase.prototype, "paidAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", Object)
], Purchase.prototype, "supplierInvoiceRef", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Purchase.prototype, "notes", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => auth_entity_1.User, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'created_by_id' }),
    __metadata("design:type", Object)
], Purchase.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], Purchase.prototype, "createdById", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => PurchaseItem, (item) => item.purchase, { cascade: true }),
    __metadata("design:type", Array)
], Purchase.prototype, "items", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => GoodsReceipt, (receipt) => receipt.purchase),
    __metadata("design:type", Array)
], Purchase.prototype, "receipts", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Purchase.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Purchase.prototype, "updatedAt", void 0);
exports.Purchase = Purchase = __decorate([
    (0, typeorm_1.Entity)('purchases')
], Purchase);
let PurchaseItem = class PurchaseItem {
    id;
    purchase;
    purchaseId;
    variant;
    variantId;
    orderedQty;
    receivedQty;
    damagedQty;
    unitCost;
    discountAmount;
    taxRate;
    lineTotal;
};
exports.PurchaseItem = PurchaseItem;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], PurchaseItem.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Purchase, (purchase) => purchase.items, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'purchase_id' }),
    __metadata("design:type", Purchase)
], PurchaseItem.prototype, "purchase", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'purchase_id', type: 'uuid' }),
    __metadata("design:type", String)
], PurchaseItem.prototype, "purchaseId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => product_entity_1.ProductVariant, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'variant_id' }),
    __metadata("design:type", product_entity_1.ProductVariant)
], PurchaseItem.prototype, "variant", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'variant_id', type: 'uuid' }),
    __metadata("design:type", String)
], PurchaseItem.prototype, "variantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], PurchaseItem.prototype, "orderedQty", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], PurchaseItem.prototype, "receivedQty", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], PurchaseItem.prototype, "damagedQty", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2 }),
    __metadata("design:type", String)
], PurchaseItem.prototype, "unitCost", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], PurchaseItem.prototype, "discountAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 5, scale: 2, default: 0 }),
    __metadata("design:type", String)
], PurchaseItem.prototype, "taxRate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], PurchaseItem.prototype, "lineTotal", void 0);
exports.PurchaseItem = PurchaseItem = __decorate([
    (0, typeorm_1.Entity)('purchase_items')
], PurchaseItem);
let GoodsReceipt = class GoodsReceipt {
    id;
    receiptNumber;
    purchase;
    purchaseId;
    idempotencyKey;
    notes;
    receivedBy;
    receivedById;
    items;
    receivedAt;
};
exports.GoodsReceipt = GoodsReceipt;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Index)({ unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, unique: true }),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "receiptNumber", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Purchase, (purchase) => purchase.receipts, {
        onDelete: 'RESTRICT',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'purchase_id' }),
    __metadata("design:type", Purchase)
], GoodsReceipt.prototype, "purchase", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'purchase_id', type: 'uuid' }),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "purchaseId", void 0);
__decorate([
    (0, typeorm_1.Index)({ unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 120, nullable: true, unique: true }),
    __metadata("design:type", Object)
], GoodsReceipt.prototype, "idempotencyKey", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], GoodsReceipt.prototype, "notes", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => auth_entity_1.User, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'received_by_id' }),
    __metadata("design:type", Object)
], GoodsReceipt.prototype, "receivedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'received_by_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], GoodsReceipt.prototype, "receivedById", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => ReceiptItem, (item) => item.receipt, { cascade: true }),
    __metadata("design:type", Array)
], GoodsReceipt.prototype, "items", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], GoodsReceipt.prototype, "receivedAt", void 0);
exports.GoodsReceipt = GoodsReceipt = __decorate([
    (0, typeorm_1.Entity)('goods_receipts')
], GoodsReceipt);
let ReceiptItem = class ReceiptItem {
    id;
    receipt;
    receiptId;
    purchaseItem;
    purchaseItemId;
    variant;
    variantId;
    receivedQty;
    damagedQty;
    notes;
};
exports.ReceiptItem = ReceiptItem;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], ReceiptItem.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => GoodsReceipt, (receipt) => receipt.items, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'receipt_id' }),
    __metadata("design:type", GoodsReceipt)
], ReceiptItem.prototype, "receipt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'receipt_id', type: 'uuid' }),
    __metadata("design:type", String)
], ReceiptItem.prototype, "receiptId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => PurchaseItem, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'purchase_item_id' }),
    __metadata("design:type", PurchaseItem)
], ReceiptItem.prototype, "purchaseItem", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'purchase_item_id', type: 'uuid' }),
    __metadata("design:type", String)
], ReceiptItem.prototype, "purchaseItemId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => product_entity_1.ProductVariant, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'variant_id' }),
    __metadata("design:type", product_entity_1.ProductVariant)
], ReceiptItem.prototype, "variant", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'variant_id', type: 'uuid' }),
    __metadata("design:type", String)
], ReceiptItem.prototype, "variantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ReceiptItem.prototype, "receivedQty", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], ReceiptItem.prototype, "damagedQty", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200, nullable: true }),
    __metadata("design:type", Object)
], ReceiptItem.prototype, "notes", void 0);
exports.ReceiptItem = ReceiptItem = __decorate([
    (0, typeorm_1.Entity)('receipt_items')
], ReceiptItem);
//# sourceMappingURL=purchase.entity.js.map