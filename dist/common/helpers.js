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
exports.PaginationQueryDto = exports.ALL_PERMISSIONS = void 0;
exports.roundMoney = roundMoney;
exports.toMoneyString = toMoneyString;
exports.generateDocNumber = generateDocNumber;
exports.csvEscape = csvEscape;
exports.buildCsv = buildCsv;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
exports.ALL_PERMISSIONS = [
    'dashboard:view',
    'customers:read',
    'customers:write',
    'suppliers:read',
    'suppliers:write',
    'products:read',
    'products:write',
    'purchases:read',
    'purchases:write',
    'purchases:receive',
    'inventory:read',
    'inventory:adjust',
    'sales:read',
    'sales:write',
    'sales:confirm',
    'sales:cancel',
    'returns:read',
    'returns:write',
    'accounts:read',
    'accounts:write',
    'payments:read',
    'payments:write',
    'expenses:read',
    'expenses:write',
    'reports:read',
    'users:read',
    'users:write',
    'roles:manage',
    'settings:read',
    'settings:write',
    'audit:read',
    'notifications:read',
];
function roundMoney(value) {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (!Number.isFinite(num))
        return 0;
    return Math.round((num + Number.EPSILON) * 100) / 100;
}
function toMoneyString(value) {
    return roundMoney(value).toFixed(2);
}
function generateDocNumber(prefix, seq) {
    const now = new Date();
    const y = now.getFullYear().toString().slice(-2);
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const suffix = seq !== undefined
        ? String(seq).padStart(4, '0')
        : Math.floor(1000 + Math.random() * 9000).toString();
    return `${prefix}-${y}${m}${d}-${suffix}`;
}
class PaginationQueryDto {
    page = 1;
    limit = 20;
    search;
    status;
    sortBy;
    sortOrder = 'DESC';
}
exports.PaginationQueryDto = PaginationQueryDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], PaginationQueryDto.prototype, "page", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], PaginationQueryDto.prototype, "limit", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PaginationQueryDto.prototype, "search", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PaginationQueryDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PaginationQueryDto.prototype, "sortBy", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PaginationQueryDto.prototype, "sortOrder", void 0);
function csvEscape(value) {
    if (value === null || value === undefined)
        return '';
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}
function buildCsv(headers, rows) {
    return [
        headers.map(csvEscape).join(','),
        ...rows.map((r) => r.map(csvEscape).join(',')),
    ].join('\r\n');
}
//# sourceMappingURL=helpers.js.map