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
exports.StockMovement = exports.StockBalance = exports.Location = void 0;
const typeorm_1 = require("typeorm");
const enums_1 = require("../../common/enums");
const product_entity_1 = require("./product.entity");
const auth_entity_1 = require("./auth.entity");
let Location = class Location {
    id;
    code;
    name;
    address;
    isDefault;
    status;
    createdAt;
    updatedAt;
};
exports.Location = Location;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Location.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Index)({ unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 40, unique: true }),
    __metadata("design:type", String)
], Location.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], Location.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Location.prototype, "address", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Location.prototype, "isDefault", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: enums_1.EntityStatus, default: enums_1.EntityStatus.ACTIVE }),
    __metadata("design:type", String)
], Location.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Location.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Location.prototype, "updatedAt", void 0);
exports.Location = Location = __decorate([
    (0, typeorm_1.Entity)('locations')
], Location);
let StockBalance = class StockBalance {
    id;
    variant;
    variantId;
    location;
    locationId;
    quantityOnHand;
    quantityDamaged;
    updatedAt;
};
exports.StockBalance = StockBalance;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], StockBalance.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => product_entity_1.ProductVariant, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'variant_id' }),
    __metadata("design:type", product_entity_1.ProductVariant)
], StockBalance.prototype, "variant", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'variant_id', type: 'uuid' }),
    __metadata("design:type", String)
], StockBalance.prototype, "variantId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Location, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'location_id' }),
    __metadata("design:type", Location)
], StockBalance.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'location_id', type: 'uuid' }),
    __metadata("design:type", String)
], StockBalance.prototype, "locationId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], StockBalance.prototype, "quantityOnHand", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], StockBalance.prototype, "quantityDamaged", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], StockBalance.prototype, "updatedAt", void 0);
exports.StockBalance = StockBalance = __decorate([
    (0, typeorm_1.Entity)('stock_balances'),
    (0, typeorm_1.Index)(['variantId', 'locationId'], { unique: true })
], StockBalance);
let StockMovement = class StockMovement {
    id;
    variant;
    variantId;
    location;
    locationId;
    type;
    quantityDelta;
    balanceAfter;
    referenceType;
    referenceId;
    reason;
    actor;
    actorId;
    createdAt;
};
exports.StockMovement = StockMovement;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], StockMovement.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => product_entity_1.ProductVariant, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'variant_id' }),
    __metadata("design:type", product_entity_1.ProductVariant)
], StockMovement.prototype, "variant", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'variant_id', type: 'uuid' }),
    __metadata("design:type", String)
], StockMovement.prototype, "variantId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Location, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'location_id' }),
    __metadata("design:type", Location)
], StockMovement.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'location_id', type: 'uuid' }),
    __metadata("design:type", String)
], StockMovement.prototype, "locationId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: enums_1.StockMovementType }),
    __metadata("design:type", String)
], StockMovement.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], StockMovement.prototype, "quantityDelta", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], StockMovement.prototype, "balanceAfter", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", Object)
], StockMovement.prototype, "referenceType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", Object)
], StockMovement.prototype, "referenceId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 240, nullable: true }),
    __metadata("design:type", Object)
], StockMovement.prototype, "reason", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => auth_entity_1.User, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'actor_id' }),
    __metadata("design:type", Object)
], StockMovement.prototype, "actor", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'actor_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], StockMovement.prototype, "actorId", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], StockMovement.prototype, "createdAt", void 0);
exports.StockMovement = StockMovement = __decorate([
    (0, typeorm_1.Entity)('stock_movements'),
    (0, typeorm_1.Index)(['variantId', 'createdAt'])
], StockMovement);
//# sourceMappingURL=inventory.entity.js.map