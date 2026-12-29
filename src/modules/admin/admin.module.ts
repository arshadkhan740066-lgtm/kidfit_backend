import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  AuditLog,
  BusinessSetting,
  Notification,
  Permission,
  Role,
  User,
} from '../../database/entities';
import { EntityStatus } from '../../common/enums';
import { PaginationQueryDto, toMoneyString } from '../../common/helpers';
import {
  Public,
  RequirePermissions,
} from '../../common/decorators/permissions.decorator';
import {
  AuthUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.module';

export class CreateUserDto {
  @IsString() name: string;
  @IsEmail() email: string;
  @IsOptional() @IsString() phone?: string;
  @IsString() @MinLength(8) password: string;
  @IsUUID() roleId: string;
}

export class UpdateUserDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsUUID() roleId?: string;
  @IsOptional() @IsEnum(EntityStatus) status?: EntityStatus;
}

export class UpdateSettingsDto {
  @IsOptional() @IsString() businessName?: string;
  @IsOptional() @IsString() tagline?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() email?: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() gstin?: string;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsString() timezone?: string;
  @IsOptional() @IsString() dateFormat?: string;
  @IsOptional() @IsString() invoicePrefix?: string;
  @IsOptional() @IsString() purchasePrefix?: string;
  @IsOptional() @Type(() => Number) @IsNumber() defaultTaxRate?: number;
  @IsOptional() @IsBoolean() lowStockAlertsEnabled?: boolean;
}

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Role) private readonly roleRepo: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permRepo: Repository<Permission>,
    @InjectRepository(BusinessSetting)
    private readonly setRepo: Repository<BusinessSetting>,
    @InjectRepository(Notification)
    private readonly notifRepo: Repository<Notification>,
    @InjectRepository(AuditLog) private readonly auditRepo: Repository<AuditLog>,
    private readonly audit: AuditService,
  ) {}

  listUsers() {
    return this.userRepo.find({
      relations: ['role'],
      order: { createdAt: 'DESC' },
    });
  }

  async createUser(dto: CreateUserDto, actor: AuthUser) {
    const exists = await this.userRepo.findOne({
      where: { email: dto.email.trim().toLowerCase() },
    });
    if (exists) throw new BadRequestException('Email is already registered');
    const role = await this.roleRepo.findOne({ where: { id: dto.roleId } });
    if (!role) throw new NotFoundException('Role not found');
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const saved = await this.userRepo.save(
      this.userRepo.create({
        name: dto.name.trim(),
        email: dto.email.trim().toLowerCase(),
        phone: dto.phone?.trim() || null,
        passwordHash,
        roleId: role.id,
        status: EntityStatus.ACTIVE,
      }),
    );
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

  async updateUser(id: string, dto: UpdateUserDto, actor: AuthUser) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    if (dto.name) user.name = dto.name.trim();
    if (dto.phone !== undefined) user.phone = dto.phone || null;
    if (dto.roleId) user.roleId = dto.roleId;
    if (dto.status) user.status = dto.status;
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

  async updateRolePermissions(
    roleId: string,
    permissionKeys: string[],
    actor: AuthUser,
  ) {
    const role = await this.roleRepo.findOne({
      where: { id: roleId },
      relations: ['permissions'],
    });
    if (!role) throw new NotFoundException('Role not found');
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
      settings = await this.setRepo.save(
        this.setRepo.create({ key: 'default', businessName: 'KidFit' }),
      );
    }
    return settings;
  }

  async updateSettings(dto: UpdateSettingsDto, actor: AuthUser) {
    const settings = await this.getSettings();
    Object.assign(settings, {
      ...dto,
      defaultTaxRate:
        dto.defaultTaxRate !== undefined
          ? toMoneyString(dto.defaultTaxRate)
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

  async listAuditLogs(query: PaginationQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 30;
    const qb = this.auditRepo.createQueryBuilder('a');
    if (query.search) {
      const s = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(a.action) LIKE :s OR LOWER(a.entity) LIKE :s OR LOWER(COALESCE(a.actorName, \'\')) LIKE :s)',
        { s },
      );
    }
    qb.orderBy('a.createdAt', 'DESC');
    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}

@ApiTags('Admin & System')
@Controller()
export class AdminController {
  constructor(private readonly service: AdminService) {}

  @Public()
  @Get('health')
  health() {
    return { status: 'ok', service: 'kidfit-api', timestamp: new Date().toISOString() };
  }

  @ApiBearerAuth()
  @Get('users')
  @RequirePermissions('users:read')
  listUsers() {
    return this.service.listUsers();
  }

  @ApiBearerAuth()
  @Post('users')
  @RequirePermissions('users:write')
  createUser(@Body() dto: CreateUserDto, @CurrentUser() actor: AuthUser) {
    return this.service.createUser(dto, actor);
  }

  @ApiBearerAuth()
  @Patch('users/:id')
  @RequirePermissions('users:write')
  updateUser(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.updateUser(id, dto, actor);
  }

  @ApiBearerAuth()
  @Get('roles')
  @RequirePermissions('users:read')
  listRoles() {
    return this.service.listRoles();
  }

  @ApiBearerAuth()
  @Get('permissions')
  @RequirePermissions('users:read')
  listPermissions() {
    return this.service.listPermissions();
  }

  @ApiBearerAuth()
  @Patch('roles/:id/permissions')
  @RequirePermissions('roles:manage')
  updateRolePermissions(
    @Param('id') id: string,
    @Body('permissions') permissions: string[],
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.updateRolePermissions(id, permissions ?? [], actor);
  }

  @ApiBearerAuth()
  @Get('settings')
  @RequirePermissions('settings:read')
  getSettings() {
    return this.service.getSettings();
  }

  @ApiBearerAuth()
  @Patch('settings')
  @RequirePermissions('settings:write')
  updateSettings(
    @Body() dto: UpdateSettingsDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.updateSettings(dto, actor);
  }

  @ApiBearerAuth()
  @Get('notifications')
  @RequirePermissions('notifications:read')
  listNotifications() {
    return this.service.listNotifications();
  }

  @ApiBearerAuth()
  @Post('notifications/read-all')
  @RequirePermissions('notifications:read')
  markAllRead() {
    return this.service.markAllNotificationsRead();
  }

  @ApiBearerAuth()
  @Get('audit-logs')
  @RequirePermissions('audit:read')
  listAuditLogs(@Query() query: PaginationQueryDto) {
    return this.service.listAuditLogs(query);
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Role,
      Permission,
      BusinessSetting,
      Notification,
      AuditLog,
    ]),
  ],
  providers: [AdminService],
  controllers: [AdminController],
})
export class AdminModule {}
