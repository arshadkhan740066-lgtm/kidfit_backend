import {
  BadRequestException,
  Body,
  Controller,
  Delete,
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
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Payment, Purchase, Supplier } from '../../database/entities';
import { EntityStatus } from '../../common/enums';
import {
  generateDocNumber,
  PaginationQueryDto,
  roundMoney,
} from '../../common/helpers';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import {
  AuthUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.module';

export class CreateSupplierDto {
  @IsOptional() @IsString() code?: string;
  @IsString() businessName: string;
  @IsOptional() @IsString() contactPerson?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() taxId?: string;
  @IsOptional() @IsString() paymentTerms?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsEnum(EntityStatus) status?: EntityStatus;
  @IsOptional() @IsBoolean() allowDuplicate?: boolean;
}

export class UpdateSupplierDto {
  @IsOptional() @IsString() businessName?: string;
  @IsOptional() @IsString() contactPerson?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() taxId?: string;
  @IsOptional() @IsString() paymentTerms?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsEnum(EntityStatus) status?: EntityStatus;
}

@Injectable()
export class SuppliersService {
  constructor(
    @InjectRepository(Supplier) private readonly repo: Repository<Supplier>,
    @InjectRepository(Purchase)
    private readonly purchaseRepo: Repository<Purchase>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    private readonly audit: AuditService,
  ) {}

  async list(query: PaginationQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const qb = this.repo.createQueryBuilder('s');
    if (query.search) {
      qb.andWhere(
        '(LOWER(s.businessName) LIKE :s OR LOWER(s.code) LIKE :s OR LOWER(COALESCE(s.contactPerson, \'\')) LIKE :s OR LOWER(COALESCE(s.phone, \'\')) LIKE :s)',
        { s: `%${query.search.trim().toLowerCase()}%` },
      );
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

  async create(dto: CreateSupplierDto, actor: AuthUser) {
    if (!dto.allowDuplicate && (dto.phone?.trim() || dto.email?.trim())) {
      const qb = this.repo.createQueryBuilder('s');
      if (dto.phone?.trim() && dto.email?.trim()) {
        qb.where('s.phone = :p OR LOWER(s.email) = LOWER(:e)', {
          p: dto.phone.trim(),
          e: dto.email.trim(),
        });
      } else if (dto.phone?.trim()) {
        qb.where('s.phone = :p', { p: dto.phone.trim() });
      } else if (dto.email?.trim()) {
        qb.where('LOWER(s.email) = LOWER(:e)', { e: dto.email.trim() });
      }
      const dup = await qb.getOne();
      if (dup) {
        throw new BadRequestException({
          message: 'A supplier with the same phone or email already exists.',
          code: 'DUPLICATE_SUPPLIER',
        });
      }
    }

    const code =
      dto.code?.trim() ||
      generateDocNumber('SUP', (await this.repo.count()) + 1);
    const saved = await this.repo.save(
      this.repo.create({
        code,
        businessName: dto.businessName.trim(),
        contactPerson: dto.contactPerson?.trim() || null,
        phone: dto.phone?.trim() || null,
        email: dto.email?.trim() || null,
        address: dto.address || null,
        taxId: dto.taxId || null,
        paymentTerms: dto.paymentTerms || null,
        notes: dto.notes || null,
        status: dto.status ?? EntityStatus.ACTIVE,
      }),
    );
    await this.audit.log({
      actor,
      action: 'CREATE',
      entity: 'Supplier',
      entityId: saved.id,
      metadata: { code: saved.code, businessName: saved.businessName },
    });
    return saved;
  }

  async findOne(id: string) {
    const supplier = await this.repo.findOne({ where: { id } });
    if (!supplier) throw new NotFoundException('Supplier not found');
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
    const totalPurchased = roundMoney(
      purchases.reduce((sum, p) => sum + parseFloat(p.totalAmount), 0),
    );
    const totalPaid = roundMoney(
      purchases.reduce((sum, p) => sum + parseFloat(p.paidAmount), 0),
    );
    return {
      ...supplier,
      summary: {
        totalOrders: purchases.length,
        totalPurchased,
        totalPaid,
        outstandingPayable: roundMoney(totalPurchased - totalPaid),
      },
      purchases,
      payments,
    };
  }

  async update(id: string, dto: UpdateSupplierDto, actor: AuthUser) {
    const supplier = await this.repo.findOne({ where: { id } });
    if (!supplier) throw new NotFoundException('Supplier not found');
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

  async deactivate(id: string, actor: AuthUser) {
    return this.update(id, { status: EntityStatus.INACTIVE }, actor);
  }
}

@ApiTags('Suppliers')
@ApiBearerAuth()
@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly service: SuppliersService) {}

  @Get()
  @RequirePermissions('suppliers:read')
  list(@Query() query: PaginationQueryDto) {
    return this.service.list(query);
  }

  @Get(':id')
  @RequirePermissions('suppliers:read')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @RequirePermissions('suppliers:write')
  create(@Body() dto: CreateSupplierDto, @CurrentUser() actor: AuthUser) {
    return this.service.create(dto, actor);
  }

  @Patch(':id')
  @RequirePermissions('suppliers:write')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateSupplierDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.update(id, dto, actor);
  }

  @Delete(':id')
  @RequirePermissions('suppliers:write')
  deactivate(@Param('id') id: string, @CurrentUser() actor: AuthUser) {
    return this.service.deactivate(id, actor);
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Supplier, Purchase, Payment])],
  providers: [SuppliersService],
  controllers: [SuppliersController],
  exports: [SuppliersService],
})
export class SuppliersModule {}
