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
exports.ReturnItem = exports.ReturnRecord = exports.SaleItem = exports.Sale = void 0;
const typeorm_1 = require("typeorm");
const enums_1 = require("../../common/enums");
const party_entity_1 = require("./party.entity");
const product_entity_1 = require("./product.entity");
const inventory_entity_1 = require("./inventory.entity");
const auth_entity_1 = require("./auth.entity");
let Sale = class Sale {
    id;
    invoiceNumber;
    customer;
    customerId;
    customerNameSnapshot;
    location;
    locationId;
    saleDate;
    status;
    paymentStatus;
    stockDeducted;
    subtotal;
    discountAmount;
    taxAmount;
    shippingAmount;
    roundingAmount;
    totalAmount;
    paidAmount;
    notes;
    confirmIdempotencyKey;
    createdBy;
    createdById;
    items;
    createdAt;
    updatedAt;
};
exports.Sale = Sale;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Sale.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Index)({ unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, unique: true }),
    __metadata("design:type", String)
], Sale.prototype, "invoiceNumber", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => party_entity_1.Customer, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'customer_id' }),
    __metadata("design:type", Object)
], Sale.prototype, "customer", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'customer_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], Sale.prototype, "customerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 140, default: 'Walk-in Customer' }),
    __metadata("design:type", String)
], Sale.prototype, "customerNameSnapshot", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => inventory_entity_1.Location, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'location_id' }),
    __metadata("design:type", inventory_entity_1.Location)
], Sale.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'location_id', type: 'uuid' }),
    __metadata("design:type", String)
], Sale.prototype, "locationId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date' }),
    __metadata("design:type", String)
], Sale.prototype, "saleDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: enums_1.SaleStatus, default: enums_1.SaleStatus.DRAFT }),
    __metadata("design:type", String)
], Sale.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.PaymentStatus,
        default: enums_1.PaymentStatus.UNPAID,
    }),
    __metadata("design:type", String)
], Sale.prototype, "paymentStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Sale.prototype, "stockDeducted", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], Sale.prototype, "subtotal", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], Sale.prototype, "discountAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], Sale.prototype, "taxAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], Sale.prototype, "shippingAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], Sale.prototype, "roundingAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], Sale.prototype, "totalAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], Sale.prototype, "paidAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Sale.prototype, "notes", void 0);
__decorate([
    (0, typeorm_1.Index)({ unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 120, nullable: true, unique: true }),
    __metadata("design:type", Object)
], Sale.prototype, "confirmIdempotencyKey", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => auth_entity_1.User, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'created_by_id' }),
    __metadata("design:type", Object)
], Sale.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], Sale.prototype, "createdById", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => SaleItem, (item) => item.sale, { cascade: true }),
    __metadata("design:type", Array)
], Sale.prototype, "items", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Sale.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Sale.prototype, "updatedAt", void 0);
exports.Sale = Sale = __decorate([
    (0, typeorm_1.Entity)('sales')
], Sale);
let SaleItem = class SaleItem {
    id;
    sale;
    saleId;
    variant;
    variantId;
    productNameSnapshot;
    skuSnapshot;
    quantity;
    unitPrice;
    unitCostSnapshot;
    discountAmount;
    taxRate;
    lineTotal;
};
exports.SaleItem = SaleItem;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], SaleItem.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Sale, (sale) => sale.items, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'sale_id' }),
    __metadata("design:type", Sale)
], SaleItem.prototype, "sale", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sale_id', type: 'uuid' }),
    __metadata("design:type", String)
], SaleItem.prototype, "saleId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => product_entity_1.ProductVariant, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'variant_id' }),
    __metadata("design:type", product_entity_1.ProductVariant)
], SaleItem.prototype, "variant", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'variant_id', type: 'uuid' }),
    __metadata("design:type", String)
], SaleItem.prototype, "variantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], SaleItem.prototype, "productNameSnapshot", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 80 }),
    __metadata("design:type", String)
], SaleItem.prototype, "skuSnapshot", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], SaleItem.prototype, "quantity", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2 }),
    __metadata("design:type", String)
], SaleItem.prototype, "unitPrice", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2 }),
    __metadata("design:type", String)
], SaleItem.prototype, "unitCostSnapshot", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], SaleItem.prototype, "discountAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 5, scale: 2, default: 0 }),
    __metadata("design:type", String)
], SaleItem.prototype, "taxRate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], SaleItem.prototype, "lineTotal", void 0);
exports.SaleItem = SaleItem = __decorate([
    (0, typeorm_1.Entity)('sale_items')
], SaleItem);
let ReturnRecord = class ReturnRecord {
    id;
    returnNumber;
    sale;
    saleId;
    reason;
    disposition;
    refundAmount;
    exchangeDifference;
    inspected;
    notes;
    createdBy;
    createdById;
    items;
    createdAt;
};
exports.ReturnRecord = ReturnRecord;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], ReturnRecord.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Index)({ unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, unique: true }),
    __metadata("design:type", String)
], ReturnRecord.prototype, "returnNumber", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Sale, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'sale_id' }),
    __metadata("design:type", Sale)
], ReturnRecord.prototype, "sale", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sale_id', type: 'uuid' }),
    __metadata("design:type", String)
], ReturnRecord.prototype, "saleId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200 }),
    __metadata("design:type", String)
], ReturnRecord.prototype, "reason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: enums_1.ReturnDisposition }),
    __metadata("design:type", String)
], ReturnRecord.prototype, "disposition", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], ReturnRecord.prototype, "refundAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], ReturnRecord.prototype, "exchangeDifference", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ReturnRecord.prototype, "inspected", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], ReturnRecord.prototype, "notes", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => auth_entity_1.User, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'created_by_id' }),
    __metadata("design:type", Object)
], ReturnRecord.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], ReturnRecord.prototype, "createdById", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => ReturnItem, (item) => item.returnRecord, { cascade: true }),
    __metadata("design:type", Array)
], ReturnRecord.prototype, "items", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], ReturnRecord.prototype, "createdAt", void 0);
exports.ReturnRecord = ReturnRecord = __decorate([
    (0, typeorm_1.Entity)('returns')
], ReturnRecord);
let ReturnItem = class ReturnItem {
    id;
    returnRecord;
    returnId;
    saleItem;
    saleItemId;
    variant;
    variantId;
    exchangeVariant;
    exchangeVariantId;
    quantity;
    condition;
    restocked;
    refundAmount;
};
exports.ReturnItem = ReturnItem;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], ReturnItem.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => ReturnRecord, (ret) => ret.items, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'return_id' }),
    __metadata("design:type", ReturnRecord)
], ReturnItem.prototype, "returnRecord", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'return_id', type: 'uuid' }),
    __metadata("design:type", String)
], ReturnItem.prototype, "returnId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => SaleItem, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'sale_item_id' }),
    __metadata("design:type", SaleItem)
], ReturnItem.prototype, "saleItem", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sale_item_id', type: 'uuid' }),
    __metadata("design:type", String)
], ReturnItem.prototype, "saleItemId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => product_entity_1.ProductVariant, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'variant_id' }),
    __metadata("design:type", product_entity_1.ProductVariant)
], ReturnItem.prototype, "variant", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'variant_id', type: 'uuid' }),
    __metadata("design:type", String)
], ReturnItem.prototype, "variantId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => product_entity_1.ProductVariant, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'exchange_variant_id' }),
    __metadata("design:type", Object)
], ReturnItem.prototype, "exchangeVariant", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'exchange_variant_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], ReturnItem.prototype, "exchangeVariantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ReturnItem.prototype, "quantity", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 60, default: 'SELLABLE' }),
    __metadata("design:type", String)
], ReturnItem.prototype, "condition", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ReturnItem.prototype, "restocked", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 14, scale: 2, default: 0 }),
    __metadata("design:type", String)
], ReturnItem.prototype, "refundAmount", void 0);
exports.ReturnItem = ReturnItem = __decorate([
    (0, typeorm_1.Entity)('return_items')
], ReturnItem);
//# sourceMappingURL=sale.entity.js.map