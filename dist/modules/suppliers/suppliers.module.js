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
exports.SuppliersModule = exports.SuppliersController = exports.SuppliersService = exports.UpdateSupplierDto = exports.CreateSupplierDto = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const entities_1 = require("../../database/entities");
const enums_1 = require("../../common/enums");
const helpers_1 = require("../../common/helpers");
const permissions_decorator_1 = require("../../common/decorators/permissions.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const audit_module_1 = require("../audit/audit.module");
class CreateSupplierDto {
    code;
    businessName;
    contactPerson;
    phone;
    email;
    address;
    taxId;
    paymentTerms;
    notes;
    status;
    allowDuplicate;
}
exports.CreateSupplierDto = CreateSupplierDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSupplierDto.prototype, "code", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSupplierDto.prototype, "businessName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSupplierDto.prototype, "contactPerson", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSupplierDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], CreateSupplierDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSupplierDto.prototype, "address", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSupplierDto.prototype, "taxId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSupplierDto.prototype, "paymentTerms", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSupplierDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.EntityStatus),
    __metadata("design:type", String)
], CreateSupplierDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateSupplierDto.prototype, "allowDuplicate", void 0);
class UpdateSupplierDto {
    businessName;
    contactPerson;
    phone;
    email;
    address;
    taxId;
    paymentTerms;
    notes;
    status;
}
exports.UpdateSupplierDto = UpdateSupplierDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSupplierDto.prototype, "businessName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSupplierDto.prototype, "contactPerson", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSupplierDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], UpdateSupplierDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSupplierDto.prototype, "address", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSupplierDto.prototype, "taxId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSupplierDto.prototype, "paymentTerms", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSupplierDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.EntityStatus),
    __metadata("design:type", String)
], UpdateSupplierDto.prototype, "status", void 0);
let SuppliersService = class SuppliersService {
    repo;
    purchaseRepo;
    paymentRepo;
    audit;
    constructor(repo, purchaseRepo, paymentRepo, audit) {
        this.repo = repo;
        this.purchaseRepo = purchaseRepo;
        this.paymentRepo = paymentRepo;
        this.audit = audit;
    }
    async list(query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const qb = this.repo.createQueryBuilder('s');
        if (query.search) {
            qb.andWhere('(LOWER(s.businessName) LIKE :s OR LOWER(s.code) LIKE :s OR LOWER(COALESCE(s.contactPerson, \'\')) LIKE :s OR LOWER(COALESCE(s.phone, \'\')) LIKE :s)', { s: `%${query.search.trim().toLowerCase()}%` });
        }
        if (query.status) {
            qb.andWhere('s.status = :status', { status: query.status });
        }
        qb.orderBy('s.createdAt', query.sortOrder === 'ASC' ? 'ASC' : 'DESC');
        const [items, total] = await qb
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();
        return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    async create(dto, actor) {
        if (!dto.allowDuplicate && (dto.phone?.trim() || dto.email?.trim())) {
            const qb = this.repo.createQueryBuilder('s');
            if (dto.phone?.trim() && dto.email?.trim()) {
                qb.where('s.phone = :p OR LOWER(s.email) = LOWER(:e)', {
                    p: dto.phone.trim(),
                    e: dto.email.trim(),
                });
            }
            else if (dto.phone?.trim()) {
                qb.where('s.phone = :p', { p: dto.phone.trim() });
            }
            else if (dto.email?.trim()) {
                qb.where('LOWER(s.email) = LOWER(:e)', { e: dto.email.trim() });
            }
            const dup = await qb.getOne();
            if (dup) {
                throw new common_1.BadRequestException({
                    message: 'A supplier with the same phone or email already exists.',
                    code: 'DUPLICATE_SUPPLIER',
                });
            }
        }
        const code = dto.code?.trim() ||
            (0, helpers_1.generateDocNumber)('SUP', (await this.repo.count()) + 1);
        const saved = await this.repo.save(this.repo.create({
            code,
            businessName: dto.businessName.trim(),
            contactPerson: dto.contactPerson?.trim() || null,
            phone: dto.phone?.trim() || null,
            email: dto.email?.trim() || null,
            address: dto.address || null,
            taxId: dto.taxId || null,
            paymentTerms: dto.paymentTerms || null,
            notes: dto.notes || null,
            status: dto.status ?? enums_1.EntityStatus.ACTIVE,
        }));
        await this.audit.log({
            actor,
            action: 'CREATE',
            entity: 'Supplier',
            entityId: saved.id,
            metadata: { code: saved.code, businessName: saved.businessName },
        });
        return saved;
    }
    async findOne(id) {
        const supplier = await this.repo.findOne({ where: { id } });
        if (!supplier)
            throw new common_1.NotFoundException('Supplier not found');
        const purchases = await this.purchaseRepo.find({
            where: { supplierId: id },
            order: { createdAt: 'DESC' },
            take: 50,
        });
        const poIds = purchases.map((p) => p.id);
        const payments = poIds.length
            ? await this.paymentRepo
                .createQueryBuilder('p')
                .where('p.sourceType = :st AND p.sourceId IN (:...ids)', {
                st: 'PURCHASE',
                ids: poIds,
            })
                .orderBy('p.createdAt', 'DESC')
                .getMany()
            : [];
        const totalPurchased = (0, helpers_1.roundMoney)(purchases.reduce((sum, p) => sum + parseFloat(p.totalAmount), 0));
        const totalPaid = (0, helpers_1.roundMoney)(purchases.reduce((sum, p) => sum + parseFloat(p.paidAmount), 0));
        return {
            ...supplier,
            summary: {
                totalOrders: purchases.length,
                totalPurchased,
                totalPaid,
                outstandingPayable: (0, helpers_1.roundMoney)(totalPurchased - totalPaid),
            },
            purchases,
            payments,
        };
    }
    async update(id, dto, actor) {
        const supplier = await this.repo.findOne({ where: { id } });
        if (!supplier)
            throw new common_1.NotFoundException('Supplier not found');
        Object.assign(supplier, dto);
        const saved = await this.repo.save(supplier);
        await this.audit.log({
            actor,
            action: 'UPDATE',
            entity: 'Supplier',
            entityId: saved.id,
            metadata: { businessName: saved.businessName, status: saved.status },
        });
        return saved;
    }
    async deactivate(id, actor) {
        return this.update(id, { status: enums_1.EntityStatus.INACTIVE }, actor);
    }
};
exports.SuppliersService = SuppliersService;
exports.SuppliersService = SuppliersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Supplier)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Purchase)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.Payment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        audit_module_1.AuditService])
], SuppliersService);
let SuppliersController = class SuppliersController {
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
    update(id, dto, actor) {
        return this.service.update(id, dto, actor);
    }
    deactivate(id, actor) {
        return this.service.deactivate(id, actor);
    }
};
exports.SuppliersController = SuppliersController;
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.RequirePermissions)('suppliers:read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [helpers_1.PaginationQueryDto]),
    __metadata("design:returntype", void 0)
], SuppliersController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('suppliers:read'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SuppliersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, permissions_decorator_1.RequirePermissions)('suppliers:write'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateSupplierDto, Object]),
    __metadata("design:returntype", void 0)
], SuppliersController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('suppliers:write'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateSupplierDto, Object]),
    __metadata("design:returntype", void 0)
], SuppliersController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('suppliers:write'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], SuppliersController.prototype, "deactivate", null);
exports.SuppliersController = SuppliersController = __decorate([
    (0, swagger_1.ApiTags)('Suppliers'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('suppliers'),
    __metadata("design:paramtypes", [SuppliersService])
], SuppliersController);
let SuppliersModule = class SuppliersModule {
};
exports.SuppliersModule = SuppliersModule;
exports.SuppliersModule = SuppliersModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([entities_1.Supplier, entities_1.Purchase, entities_1.Payment])],
        providers: [SuppliersService],
        controllers: [SuppliersController],
        exports: [SuppliersService],
    })
], SuppliersModule);
//# sourceMappingURL=suppliers.module.js.map