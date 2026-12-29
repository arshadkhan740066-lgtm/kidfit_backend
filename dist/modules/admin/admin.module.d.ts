import { Repository } from 'typeorm';
import { AuditLog, BusinessSetting, Notification, Permission, Role, User } from '../../database/entities';
import { EntityStatus } from '../../common/enums';
import { PaginationQueryDto } from '../../common/helpers';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.module';
export declare class CreateUserDto {
    name: string;
    email: string;
    phone?: string;
    password: string;
    roleId: string;
}
export declare class UpdateUserDto {
    name?: string;
    phone?: string;
    roleId?: string;
    status?: EntityStatus;
}
export declare class UpdateSettingsDto {
    businessName?: string;
    tagline?: string;
    phone?: string;
    email?: string;
    address?: string;
    gstin?: string;
    currency?: string;
    timezone?: string;
    dateFormat?: string;
    invoicePrefix?: string;
    purchasePrefix?: string;
    defaultTaxRate?: number;
    lowStockAlertsEnabled?: boolean;
}
export declare class AdminService {
    private readonly userRepo;
    private readonly roleRepo;
    private readonly permRepo;
    private readonly setRepo;
    private readonly notifRepo;
    private readonly auditRepo;
    private readonly audit;
    constructor(userRepo: Repository<User>, roleRepo: Repository<Role>, permRepo: Repository<Permission>, setRepo: Repository<BusinessSetting>, notifRepo: Repository<Notification>, auditRepo: Repository<AuditLog>, audit: AuditService);
    listUsers(): Promise<User[]>;
    createUser(dto: CreateUserDto, actor: AuthUser): Promise<User | null>;
    updateUser(id: string, dto: UpdateUserDto, actor: AuthUser): Promise<User | null>;
    listRoles(): Promise<Role[]>;
    listPermissions(): Promise<Permission[]>;
    updateRolePermissions(roleId: string, permissionKeys: string[], actor: AuthUser): Promise<Role>;
    getSettings(): Promise<BusinessSetting>;
    updateSettings(dto: UpdateSettingsDto, actor: AuthUser): Promise<BusinessSetting>;
    listNotifications(): Promise<Notification[]>;
    markAllNotificationsRead(): Promise<{
        success: boolean;
    }>;
    listAuditLogs(query: PaginationQueryDto): Promise<{
        items: AuditLog[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
}
export declare class AdminController {
    private readonly service;
    constructor(service: AdminService);
    health(): {
        status: string;
        service: string;
        timestamp: string;
    };
    listUsers(): Promise<User[]>;
    createUser(dto: CreateUserDto, actor: AuthUser): Promise<User | null>;
    updateUser(id: string, dto: UpdateUserDto, actor: AuthUser): Promise<User | null>;
    listRoles(): Promise<Role[]>;
    listPermissions(): Promise<Permission[]>;
    updateRolePermissions(id: string, permissions: string[], actor: AuthUser): Promise<Role>;
    getSettings(): Promise<BusinessSetting>;
    updateSettings(dto: UpdateSettingsDto, actor: AuthUser): Promise<BusinessSetting>;
    listNotifications(): Promise<Notification[]>;
    markAllRead(): Promise<{
        success: boolean;
    }>;
    listAuditLogs(query: PaginationQueryDto): Promise<{
        items: AuditLog[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
}
export declare class AdminModule {
}
