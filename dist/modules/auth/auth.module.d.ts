import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { Strategy } from 'passport-jwt';
import { User } from '../../database/entities';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.module';
export declare class LoginDto {
    email: string;
    password: string;
}
export declare class RefreshDto {
    refreshToken: string;
}
export declare class UpdateProfileDto {
    name?: string;
    email?: string;
    phone?: string;
}
export declare class ChangePasswordDto {
    currentPassword: string;
    newPassword: string;
}
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly userRepo;
    constructor(config: ConfigService, userRepo: Repository<User>);
    validate(payload: {
        sub: string;
    }): Promise<AuthUser>;
}
export declare class AuthService {
    private readonly userRepo;
    private readonly jwtService;
    private readonly config;
    private readonly audit;
    constructor(userRepo: Repository<User>, jwtService: JwtService, config: ConfigService, audit: AuditService);
    private signTokens;
    login(dto: LoginDto): Promise<{
        user: {
            id: string;
            name: string;
            email: string;
            phone: string | null;
            roleId: string;
            roleName: string;
            permissions: string[];
        };
        accessToken: string;
        refreshToken: string;
    }>;
    refresh(dto: RefreshDto): Promise<{
        user: {
            id: string;
            name: string;
            email: string;
            phone: string | null;
            roleId: string;
            roleName: string;
            permissions: string[];
        };
        accessToken: string;
        refreshToken: string;
    }>;
    logout(userId: string): Promise<{
        success: boolean;
    }>;
    updateProfile(userId: string, dto: UpdateProfileDto): Promise<{
        id: string;
        name: string;
        email: string;
        phone: string | null;
        roleId: string;
        roleName: string;
        permissions: string[];
    }>;
    changePassword(userId: string, dto: ChangePasswordDto): Promise<{
        success: boolean;
    }>;
}
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(dto: LoginDto): Promise<{
        user: {
            id: string;
            name: string;
            email: string;
            phone: string | null;
            roleId: string;
            roleName: string;
            permissions: string[];
        };
        accessToken: string;
        refreshToken: string;
    }>;
    refresh(dto: RefreshDto): Promise<{
        user: {
            id: string;
            name: string;
            email: string;
            phone: string | null;
            roleId: string;
            roleName: string;
            permissions: string[];
        };
        accessToken: string;
        refreshToken: string;
    }>;
    logout(user: AuthUser): Promise<{
        success: boolean;
    }>;
    me(user: AuthUser): AuthUser;
    updateProfile(user: AuthUser, dto: UpdateProfileDto): Promise<{
        id: string;
        name: string;
        email: string;
        phone: string | null;
        roleId: string;
        roleName: string;
        permissions: string[];
    }>;
    changePassword(user: AuthUser, dto: ChangePasswordDto): Promise<{
        success: boolean;
    }>;
}
export declare class AuthModule {
}
export {};
