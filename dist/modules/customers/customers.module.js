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
exports.CustomersModule = exports.CustomersController = exports.CustomersService = exports.UpdateCustomerDto = exports.CreateCustomerDto = void 0;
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
class CreateCustomerDto {
    code;
    name;
    phone;
    email;
    billingAddress;
    shippingAddress;
    dateOfBirth;
    childSizePreference;
    notes;
    status;
    allowDuplicate;
}
exports.CreateCustomerDto = CreateCustomerDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "code", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "billingAddress", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "shippingAddress", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "dateOfBirth", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "childSizePreference", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.EntityStatus),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateCustomerDto.prototype, "allowDuplicate", void 0);
class UpdateCustomerDto {
    name;
    phone;
    email;
    billingAddress;
    shippingAddress;
    dateOfBirth;
    childSizePreference;
    notes;
    status;
}
exports.UpdateCustomerDto = UpdateCustomerDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCustomerDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCustomerDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], UpdateCustomerDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCustomerDto.prototype, "billingAddress", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCustomerDto.prototype, "shippingAddress", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCustomerDto.prototype, "dateOfBirth", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCustomerDto.prototype, "childSizePreference", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCustomerDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.EntityStatus),
    __metadata("design:type", String)
], UpdateCustomerDto.prototype, "status", void 0);
let CustomersService = class CustomersService {
    repo;
    saleRepo;
    paymentRepo;
    audit;
    constructor(repo, saleRepo, paymentRepo, audit) {
        this.repo = repo;
        this.saleRepo = saleRepo;
        this.paymentRepo = paymentRepo;
        this.audit = audit;
    }
    async list(query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const qb = this.repo.createQueryBuilder('c');
        if (query.search) {
            qb.andWhere('(LOWER(c.name) LIKE :s OR LOWER(c.code) LIKE :s OR LOWER(COALESCE(c.email, \'\')) LIKE :s OR LOWER(COALESCE(c.phone, \'\')) LIKE :s)', { s: `%${query.search.trim().toLowerCase()}%` });
        }
        if (query.status) {
            qb.andWhere('c.status = :status', { status: query.status });
        }
        const allowedSort = {
            name: 'c.name',
            code: 'c.code',
            createdAt: 'c.createdAt',
            status: 'c.status',
        };
        const sortCol = allowedSort[query.sortBy ?? ''] ?? 'c.createdAt';
        qb.orderBy(sortCol, query.sortOrder === 'ASC' ? 'ASC' : 'DESC');
        const [items, total] = await qb
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();
        return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    async checkDuplicate(phone, email, excludeId) {
        const matches = [];
        if (phone?.trim()) {
            const qb = this.repo
                .createQueryBuilder('c')
                .where('c.phone = :phone', { phone: phone.trim() });
            if (excludeId)
                qb.andWhere('c.id != :id', { id: excludeId });
            matches.push(...(await qb.getMany()));
        }
        if (email?.trim()) {
            const qb = this.repo
                .createQueryBuilder('c')
                .where('LOWER(c.email) = LOWER(:email)', { email: email.trim() });
            if (excludeId)
                qb.andWhere('c.id != :id', { id: excludeId });
            const found = await qb.getMany();
            for (const f of found) {
                if (!matches.some((m) => m.id === f.id))
                    matches.push(f);
            }
        }
        return matches;
    }
    async create(dto, actor) {
        const dups = await this.checkDuplicate(dto.phone, dto.email);
        if (dups.length > 0 && !dto.allowDuplicate) {
            throw new common_1.BadRequestException({
                message: 'A customer with the same phone or email already exists.',
                code: 'DUPLICATE_CUSTOMER',
                duplicates: dups.map((d) => ({
                    id: d.id,
                    code: d.code,
                    name: d.name,
                    phone: d.phone,
                    email: d.email,
                })),
            });
        }
        const code = dto.code?.trim() ||
            (0, helpers_1.generateDocNumber)('CUST', (await this.repo.count()) + 1);
        const entity = this.repo.create({
            code,
            name: dto.name.trim(),
            phone: dto.phone?.trim() || null,
            email: dto.email?.trim() || null,
            billingAddress: dto.billingAddress || null,
            shippingAddress: dto.shippingAddress || null,
            dateOfBirth: dto.dateOfBirth || null,
            childSizePreference: dto.childSizePreference || null,
            notes: dto.notes || null,
            status: dto.status ?? enums_1.EntityStatus.ACTIVE,
        });
        const saved = await this.repo.save(entity);
        await this.audit.log({
            actor,
            action: 'CREATE',
            entity: 'Customer',
            entityId: saved.id,
            metadata: { code: saved.code, name: saved.name },
        });
        return saved;
    }
    async findOne(id) {
        const customer = await this.repo.findOne({ where: { id } });
        if (!customer)
            throw new common_1.NotFoundException('Customer not found');
        const sales = await this.saleRepo.find({
            where: { customerId: id },
            order: { createdAt: 'DESC' },
            take: 50,
        });
        const saleIds = sales.map((s) => s.id);
        const payments = saleIds.length
            ? await this.paymentRepo
                .createQueryBuilder('p')
                .where('p.sourceType = :st AND p.sourceId IN (:...ids)', {
                st: 'SALE',
                ids: saleIds,
            })
                .orderBy('p.createdAt', 'DESC')
                .getMany()
            : [];
        const totalOrders = sales.length;
        const totalSpent = (0, helpers_1.roundMoney)(sales.reduce((sum, s) => sum + parseFloat(s.totalAmount), 0));
        const totalPaid = (0, helpers_1.roundMoney)(sales.reduce((sum, s) => sum + parseFloat(s.paidAmount), 0));
        const outstandingBalance = (0, helpers_1.roundMoney)(totalSpent - totalPaid);
        return {
            ...customer,
            summary: { totalOrders, totalSpent, totalPaid, outstandingBalance },
            sales,
            payments,
        };
    }
    async update(id, dto, actor) {
        const customer = await this.repo.findOne({ where: { id } });
        if (!customer)
            throw new common_1.NotFoundException('Customer not found');
        Object.assign(customer, {
            ...dto,
            name: dto.name?.trim() ?? customer.name,
            phone: dto.phone !== undefined ? dto.phone?.trim() || null : customer.phone,
            email: dto.email !== undefined ? dto.email?.trim() || null : customer.email,
        });
        const saved = await this.repo.save(customer);
        await this.audit.log({
            actor,
            action: 'UPDATE',
            entity: 'Customer',
            entityId: saved.id,
            metadata: { name: saved.name, status: saved.status },
        });
        return saved;
    }
    async deactivate(id, actor) {
        return this.update(id, { status: enums_1.EntityStatus.INACTIVE }, actor);
    }
    async exportCsv(query) {
        const res = await this.list({ ...query, page: 1, limit: 10000 });
        return (0, helpers_1.buildCsv)(['Code', 'Name', 'Phone', 'Email', 'Status', 'Child Size Pref', 'Created At'], res.items.map((c) => [
            c.code,
            c.name,
            c.phone ?? '',
            c.email ?? '',
            c.status,
            c.childSizePreference ?? '',
            c.createdAt.toISOString(),
        ]));
    }
};
exports.CustomersService = CustomersService;
exports.CustomersService = CustomersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Customer)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Sale)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.Payment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        audit_module_1.AuditService])
], CustomersService);
let CustomersController = class CustomersController {
    service;
    constructor(service) {
        this.service = service;
    }
    list(query) {
        return this.service.list(query);
    }
    async exportCsv(query, res) {
        const csv = await this.service.exportCsv(query);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="kidfit-customers.csv"');
        res.send(csv);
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
exports.CustomersController = CustomersController;
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.RequirePermissions)('customers:read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [helpers_1.PaginationQueryDto]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "list", null);
__decorate([
    (0, common_1.Get)('export'),
    (0, permissions_decorator_1.RequirePermissions)('customers:read'),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [helpers_1.PaginationQueryDto, Object]),
    __metadata("design:returntype", Promise)
], CustomersController.prototype, "exportCsv", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('customers:read'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, permissions_decorator_1.RequirePermissions)('customers:write'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateCustomerDto, Object]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('customers:write'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateCustomerDto, Object]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('customers:write'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "deactivate", null);
exports.CustomersController = CustomersController = __decorate([
    (0, swagger_1.ApiTags)('Customers'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('customers'),
    __metadata("design:paramtypes", [CustomersService])
], CustomersController);
let CustomersModule = class CustomersModule {
};
exports.CustomersModule = CustomersModule;
exports.CustomersModule = CustomersModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([entities_1.Customer, entities_1.Sale, entities_1.Payment])],
        providers: [CustomersService],
        controllers: [CustomersController],
        exports: [CustomersService],
    })
], CustomersModule);
//# sourceMappingURL=customers.module.js.map