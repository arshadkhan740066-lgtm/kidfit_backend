"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminModule = exports.AdminController = exports.AdminService = exports.UpdateSettingsDto = exports.UpdateUserDto = exports.CreateUserDto = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = __importStar(require("bcryptjs"));
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
const entities_1 = require("../../database/entities");
const enums_1 = require("../../common/enums");
const helpers_1 = require("../../common/helpers");
const permissions_decorator_1 = require("../../common/decorators/permissions.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const audit_module_1 = require("../audit/audit.module");
class CreateUserDto {
    name;
    email;
    phone;
    password;
    roleId;
}
exports.CreateUserDto = CreateUserDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(8),
    __metadata("design:type", String)
], CreateUserDto.prototype, "password", void 0);
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "roleId", void 0);
class UpdateUserDto {
    name;
    phone;
    roleId;
    status;
}
exports.UpdateUserDto = UpdateUserDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "roleId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.EntityStatus),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "status", void 0);
class UpdateSettingsDto {
    businessName;
    tagline;
    phone;
    email;
    address;
    gstin;
    currency;
    timezone;
    dateFormat;
    invoicePrefix;
    purchasePrefix;
    defaultTaxRate;
    lowStockAlertsEnabled;
}
exports.UpdateSettingsDto = UpdateSettingsDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSettingsDto.prototype, "businessName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSettingsDto.prototype, "tagline", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSettingsDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSettingsDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSettingsDto.prototype, "address", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSettingsDto.prototype, "gstin", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSettingsDto.prototype, "currency", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSettingsDto.prototype, "timezone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSettingsDto.prototype, "dateFormat", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSettingsDto.prototype, "invoicePrefix", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSettingsDto.prototype, "purchasePrefix", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], UpdateSettingsDto.prototype, "defaultTaxRate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateSettingsDto.prototype, "lowStockAlertsEnabled", void 0);
let AdminService = class AdminService {
    userRepo;
    roleRepo;
    permRepo;
    setRepo;
    notifRepo;
    auditRepo;
    audit;
    constructor(userRepo, roleRepo, permRepo, setRepo, notifRepo, auditRepo, audit) {
        this.userRepo = userRepo;
        this.roleRepo = roleRepo;
        this.permRepo = permRepo;
        this.setRepo = setRepo;
        this.notifRepo = notifRepo;
        this.auditRepo = auditRepo;
        this.audit = audit;
    }
    listUsers() {
        return this.userRepo.find({
            relations: ['role'],
            order: { createdAt: 'DESC' },
        });
    }
    async createUser(dto, actor) {
        const exists = await this.userRepo.findOne({
            where: { email: dto.email.trim().toLowerCase() },
        });
        if (exists)
            throw new common_1.BadRequestException('Email is already registered');
        const role = await this.roleRepo.findOne({ where: { id: dto.roleId } });
        if (!role)
            throw new common_1.NotFoundException('Role not found');
        const passwordHash = await bcrypt.hash(dto.password, 10);
        const saved = await this.userRepo.save(this.userRepo.create({
            name: dto.name.trim(),
            email: dto.email.trim().toLowerCase(),
            phone: dto.phone?.trim() || null,
            passwordHash,
            roleId: role.id,
            status: enums_1.EntityStatus.ACTIVE,
        }));
        await this.audit.log({
            actor,
            action: 'CREATE_USER',
            entity: 'User',
            entityId: saved.id,
            metadata: { email: saved.email, role: role.name },
        });
        return this.userRepo.findOne({
            where: { id: saved.id },
            relations: ['role'],
        });
    }
    async updateUser(id, dto, actor) {
        const user = await this.userRepo.findOne({ where: { id } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        if (dto.name)
            user.name = dto.name.trim();
        if (dto.phone !== undefined)
            user.phone = dto.phone || null;
        if (dto.roleId)
            user.roleId = dto.roleId;
        if (dto.status)
            user.status = dto.status;
        await this.userRepo.save(user);
        await this.audit.log({
            actor,
            action: 'UPDATE_USER',
            entity: 'User',
            entityId: user.id,
            metadata: { status: user.status, roleId: user.roleId },
        });
        return this.userRepo.findOne({ where: { id }, relations: ['role'] });
    }
    listRoles() {
        return this.roleRepo.find({
            relations: ['permissions'],
            order: { name: 'ASC' },
        });
    }
    listPermissions() {
        return this.permRepo.find({ order: { module: 'ASC', key: 'ASC' } });
    }
    async updateRolePermissions(roleId, permissionKeys, actor) {
        const role = await this.roleRepo.findOne({
            where: { id: roleId },
            relations: ['permissions'],
        });
        if (!role)
            throw new common_1.NotFoundException('Role not found');
        const perms = permissionKeys.length
            ? await this.permRepo
                .createQueryBuilder('p')
                .where('p.key IN (:...keys)', { keys: permissionKeys })
                .getMany()
            : [];
        role.permissions = perms;
        const saved = await this.roleRepo.save(role);
        await this.audit.log({
            actor,
            action: 'UPDATE_ROLE_PERMISSIONS',
            entity: 'Role',
            entityId: role.id,
            metadata: { role: role.name, count: perms.length },
        });
        return saved;
    }
    async getSettings() {
        let settings = await this.setRepo.findOne({ where: { key: 'default' } });
        if (!settings) {
            settings = await this.setRepo.save(this.setRepo.create({ key: 'default', businessName: 'KidFit' }));
        }
        return settings;
    }
    async updateSettings(dto, actor) {
        const settings = await this.getSettings();
        Object.assign(settings, {
            ...dto,
            defaultTaxRate: dto.defaultTaxRate !== undefined
                ? (0, helpers_1.toMoneyString)(dto.defaultTaxRate)
                : settings.defaultTaxRate,
        });
        const saved = await this.setRepo.save(settings);
        await this.audit.log({
            actor,
            action: 'UPDATE_SETTINGS',
            entity: 'BusinessSetting',
            entityId: saved.id,
        });
        return saved;
    }
    listNotifications() {
        return this.notifRepo.find({ order: { createdAt: 'DESC' }, take: 50 });
    }
    async markAllNotificationsRead() {
        await this.notifRepo.update({ isRead: false }, { isRead: true });
        return { success: true };
    }
    async listAuditLogs(query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 30;
        const qb = this.auditRepo.createQueryBuilder('a');
        if (query.search) {
            const s = `%${query.search.trim().toLowerCase()}%`;
            qb.andWhere('(LOWER(a.action) LIKE :s OR LOWER(a.entity) LIKE :s OR LOWER(COALESCE(a.actorName, \'\')) LIKE :s)', { s });
        }
        qb.orderBy('a.createdAt', 'DESC');
        const [items, total] = await qb
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();
        return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Role)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.Permission)),
    __param(3, (0, typeorm_1.InjectRepository)(entities_1.BusinessSetting)),
    __param(4, (0, typeorm_1.InjectRepository)(entities_1.Notification)),
    __param(5, (0, typeorm_1.InjectRepository)(entities_1.AuditLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        audit_module_1.AuditService])
], AdminService);
let AdminController = class AdminController {
    service;
    constructor(service) {
        this.service = service;
    }
    health() {
        return { status: 'ok', service: 'kidfit-api', timestamp: new Date().toISOString() };
    }
    listUsers() {
        return this.service.listUsers();
    }
    createUser(dto, actor) {
        return this.service.createUser(dto, actor);
    }
    updateUser(id, dto, actor) {
        return this.service.updateUser(id, dto, actor);
    }
    listRoles() {
        return this.service.listRoles();
    }
    listPermissions() {
        return this.service.listPermissions();
    }
    updateRolePermissions(id, permissions, actor) {
        return this.service.updateRolePermissions(id, permissions ?? [], actor);
    }
    getSettings() {
        return this.service.getSettings();
    }
    updateSettings(dto, actor) {
        return this.service.updateSettings(dto, actor);
    }
    listNotifications() {
        return this.service.listNotifications();
    }
    markAllRead() {
        return this.service.markAllNotificationsRead();
    }
    listAuditLogs(query) {
        return this.service.listAuditLogs(query);
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, permissions_decorator_1.Public)(),
    (0, common_1.Get)('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "health", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Get)('users'),
    (0, permissions_decorator_1.RequirePermissions)('users:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "listUsers", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Post)('users'),
    (0, permissions_decorator_1.RequirePermissions)('users:write'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateUserDto, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "createUser", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Patch)('users/:id'),
    (0, permissions_decorator_1.RequirePermissions)('users:write'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateUserDto, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateUser", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Get)('roles'),
    (0, permissions_decorator_1.RequirePermissions)('users:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "listRoles", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Get)('permissions'),
    (0, permissions_decorator_1.RequirePermissions)('users:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "listPermissions", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Patch)('roles/:id/permissions'),
    (0, permissions_decorator_1.RequirePermissions)('roles:manage'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('permissions')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Array, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateRolePermissions", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Get)('settings'),
    (0, permissions_decorator_1.RequirePermissions)('settings:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getSettings", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Patch)('settings'),
    (0, permissions_decorator_1.RequirePermissions)('settings:write'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [UpdateSettingsDto, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateSettings", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Get)('notifications'),
    (0, permissions_decorator_1.RequirePermissions)('notifications:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "listNotifications", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Post)('notifications/read-all'),
    (0, permissions_decorator_1.RequirePermissions)('notifications:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "markAllRead", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Get)('audit-logs'),
    (0, permissions_decorator_1.RequirePermissions)('audit:read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [helpers_1.PaginationQueryDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "listAuditLogs", null);
exports.AdminController = AdminController = __decorate([
    (0, swagger_1.ApiTags)('Admin & System'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [AdminService])
], AdminController);
let AdminModule = class AdminModule {
};
exports.AdminModule = AdminModule;
exports.AdminModule = AdminModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                entities_1.User,
                entities_1.Role,
                entities_1.Permission,
                entities_1.BusinessSetting,
                entities_1.Notification,
                entities_1.AuditLog,
            ]),
        ],
        providers: [AdminService],
        controllers: [AdminController],
    })
], AdminModule);
//# sourceMappingURL=admin.module.js.map