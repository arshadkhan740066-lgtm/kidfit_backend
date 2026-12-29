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
exports.AuthModule = exports.AuthController = exports.AuthService = exports.JwtStrategy = exports.ChangePasswordDto = exports.UpdateProfileDto = exports.RefreshDto = exports.LoginDto = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
const passport_1 = require("@nestjs/passport");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const passport_jwt_1 = require("passport-jwt");
const bcrypt = __importStar(require("bcryptjs"));
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const entities_1 = require("../../database/entities");
const enums_1 = require("../../common/enums");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const permissions_decorator_1 = require("../../common/decorators/permissions.decorator");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const audit_module_1 = require("../audit/audit.module");
class LoginDto {
    email;
    password;
}
exports.LoginDto = LoginDto;
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], LoginDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(6),
    __metadata("design:type", String)
], LoginDto.prototype, "password", void 0);
class RefreshDto {
    refreshToken;
}
exports.RefreshDto = RefreshDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RefreshDto.prototype, "refreshToken", void 0);
class UpdateProfileDto {
    name;
    email;
    phone;
}
exports.UpdateProfileDto = UpdateProfileDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(2),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProfileDto.prototype, "phone", void 0);
class ChangePasswordDto {
    currentPassword;
    newPassword;
}
exports.ChangePasswordDto = ChangePasswordDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(6),
    __metadata("design:type", String)
], ChangePasswordDto.prototype, "currentPassword", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(8),
    __metadata("design:type", String)
], ChangePasswordDto.prototype, "newPassword", void 0);
let JwtStrategy = class JwtStrategy extends (0, passport_1.PassportStrategy)(passport_jwt_1.Strategy) {
    userRepo;
    constructor(config, userRepo) {
        super({
            jwtFromRequest: passport_jwt_1.ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: config.get('JWT_ACCESS_SECRET', 'kidfit-dev-access-secret-change-me'),
        });
        this.userRepo = userRepo;
    }
    async validate(payload) {
        const user = await this.userRepo.findOne({
            where: { id: payload.sub },
            relations: ['role', 'role.permissions'],
        });
        if (!user || user.status !== enums_1.EntityStatus.ACTIVE) {
            throw new common_1.UnauthorizedException('User inactive or not found');
        }
        return {
            id: user.id,
            email: user.email,
            name: user.name,
            phone: user.phone,
            roleId: user.roleId,
            roleName: user.role.name,
            permissions: user.role.permissions.map((p) => p.key),
        };
    }
};
exports.JwtStrategy = JwtStrategy;
exports.JwtStrategy = JwtStrategy = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.User)),
    __metadata("design:paramtypes", [config_1.ConfigService,
        typeorm_2.Repository])
], JwtStrategy);
let AuthService = class AuthService {
    userRepo;
    jwtService;
    config;
    audit;
    constructor(userRepo, jwtService, config, audit) {
        this.userRepo = userRepo;
        this.jwtService = jwtService;
        this.config = config;
        this.audit = audit;
    }
    async signTokens(user) {
        const payload = { sub: user.id, email: user.email, role: user.role.name };
        const accessSecret = this.config.get('JWT_ACCESS_SECRET', 'kidfit-dev-access-secret-change-me');
        const refreshSecret = this.config.get('JWT_REFRESH_SECRET', 'kidfit-dev-refresh-secret-change-me');
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: accessSecret,
                expiresIn: this.config.get('JWT_ACCESS_EXPIRES_IN', '1d'),
            }),
            this.jwtService.signAsync(payload, {
                secret: refreshSecret,
                expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN', '7d'),
            }),
        ]);
        return { accessToken, refreshToken };
    }
    async login(dto) {
        const user = await this.userRepo
            .createQueryBuilder('u')
            .addSelect('u.passwordHash')
            .leftJoinAndSelect('u.role', 'role')
            .leftJoinAndSelect('role.permissions', 'permissions')
            .where('LOWER(u.email) = LOWER(:email)', { email: dto.email.trim() })
            .getOne();
        if (!user || user.status !== enums_1.EntityStatus.ACTIVE) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        const ok = await bcrypt.compare(dto.password, user.passwordHash);
        if (!ok) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        const tokens = await this.signTokens(user);
        user.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
        user.lastLoginAt = new Date();
        await this.userRepo.save(user);
        await this.audit.log({
            actor: { id: user.id, name: user.name },
            action: 'LOGIN',
            entity: 'User',
            entityId: user.id,
        });
        return {
            ...tokens,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                roleId: user.roleId,
                roleName: user.role.name,
                permissions: user.role.permissions.map((p) => p.key),
            },
        };
    }
    async refresh(dto) {
        const refreshSecret = this.config.get('JWT_REFRESH_SECRET', 'kidfit-dev-refresh-secret-change-me');
        let payload;
        try {
            payload = await this.jwtService.verifyAsync(dto.refreshToken, {
                secret: refreshSecret,
            });
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const user = await this.userRepo
            .createQueryBuilder('u')
            .addSelect('u.refreshTokenHash')
            .leftJoinAndSelect('u.role', 'role')
            .leftJoinAndSelect('role.permissions', 'permissions')
            .where('u.id = :id', { id: payload.sub })
            .getOne();
        if (!user ||
            user.status !== enums_1.EntityStatus.ACTIVE ||
            !user.refreshTokenHash) {
            throw new common_1.UnauthorizedException('Session expired');
        }
        const match = await bcrypt.compare(dto.refreshToken, user.refreshTokenHash);
        if (!match) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const tokens = await this.signTokens(user);
        user.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
        await this.userRepo.save(user);
        return {
            ...tokens,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                roleId: user.roleId,
                roleName: user.role.name,
                permissions: user.role.permissions.map((p) => p.key),
            },
        };
    }
    async logout(userId) {
        await this.userRepo.update(userId, { refreshTokenHash: null });
        return { success: true };
    }
    async updateProfile(userId, dto) {
        const user = await this.userRepo.findOne({
            where: { id: userId },
            relations: ['role', 'role.permissions'],
        });
        if (!user)
            throw new common_1.UnauthorizedException('User not found');
        if (dto.email && dto.email.trim().toLowerCase() !== user.email.toLowerCase()) {
            const existing = await this.userRepo.findOne({
                where: { email: dto.email.trim().toLowerCase() },
            });
            if (existing && existing.id !== user.id) {
                throw new common_1.BadRequestException('That email address is already in use');
            }
            user.email = dto.email.trim().toLowerCase();
        }
        if (dto.name !== undefined && dto.name.trim()) {
            user.name = dto.name.trim();
        }
        if (dto.phone !== undefined) {
            user.phone = dto.phone.trim() || null;
        }
        const saved = await this.userRepo.save(user);
        await this.audit.log({
            actor: { id: saved.id, name: saved.name },
            action: 'PROFILE_UPDATED',
            entity: 'User',
            entityId: saved.id,
            metadata: { name: saved.name, email: saved.email, phone: saved.phone },
        });
        return {
            id: saved.id,
            name: saved.name,
            email: saved.email,
            phone: saved.phone,
            roleId: saved.roleId,
            roleName: saved.role.name,
            permissions: saved.role.permissions.map((p) => p.key),
        };
    }
    async changePassword(userId, dto) {
        const user = await this.userRepo
            .createQueryBuilder('u')
            .addSelect('u.passwordHash')
            .where('u.id = :id', { id: userId })
            .getOne();
        if (!user)
            throw new common_1.UnauthorizedException('User not found');
        const ok = await bcrypt.compare(dto.currentPassword, user.passwordHash);
        if (!ok) {
            throw new common_1.UnauthorizedException('Current password is incorrect');
        }
        user.passwordHash = await bcrypt.hash(dto.newPassword, 10);
        user.refreshTokenHash = null;
        await this.userRepo.save(user);
        await this.audit.log({
            actor: { id: user.id, name: user.name },
            action: 'PASSWORD_CHANGED',
            entity: 'User',
            entityId: user.id,
        });
        return { success: true };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        jwt_1.JwtService,
        config_1.ConfigService,
        audit_module_1.AuditService])
], AuthService);
let AuthController = class AuthController {
    authService;
    constructor(authService) {
        this.authService = authService;
    }
    login(dto) {
        return this.authService.login(dto);
    }
    refresh(dto) {
        return this.authService.refresh(dto);
    }
    logout(user) {
        return this.authService.logout(user.id);
    }
    me(user) {
        return user;
    }
    updateProfile(user, dto) {
        return this.authService.updateProfile(user.id, dto);
    }
    changePassword(user, dto) {
        return this.authService.changePassword(user.id, dto);
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, permissions_decorator_1.Public)(),
    (0, common_1.Post)('login'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Authenticate and receive JWT tokens' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [LoginDto]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "login", null);
__decorate([
    (0, permissions_decorator_1.Public)(),
    (0, common_1.Post)('refresh'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Refresh access token' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [RefreshDto]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "refresh", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('logout'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "logout", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('me'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "me", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Patch)('me'),
    (0, swagger_1.ApiOperation)({ summary: 'Update current user profile' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, UpdateProfileDto]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "updateProfile", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('change-password'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ChangePasswordDto]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "changePassword", null);
exports.AuthController = AuthController = __decorate([
    (0, swagger_1.ApiTags)('Auth'),
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [AuthService])
], AuthController);
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([entities_1.User, entities_1.Role, entities_1.Permission]),
            passport_1.PassportModule.register({ defaultStrategy: 'jwt' }),
            jwt_1.JwtModule.register({}),
        ],
        providers: [AuthService, JwtStrategy],
        controllers: [AuthController],
        exports: [AuthService, JwtStrategy, passport_1.PassportModule],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map