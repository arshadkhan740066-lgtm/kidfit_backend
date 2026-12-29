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
  Res,
} from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Response } from 'express';
import { Repository } from 'typeorm';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Customer, Payment, Sale } from '../../database/entities';
import { EntityStatus } from '../../common/enums';
import {
  buildCsv,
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

export class CreateCustomerDto {
  @IsOptional() @IsString() code?: string;
  @IsString() name: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() billingAddress?: string;
  @IsOptional() @IsString() shippingAddress?: string;
  @IsOptional() @IsString() dateOfBirth?: string;
  @IsOptional() @IsString() childSizePreference?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsEnum(EntityStatus) status?: EntityStatus;
  @IsOptional() @IsBoolean() allowDuplicate?: boolean;
}

export class UpdateCustomerDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() billingAddress?: string;
  @IsOptional() @IsString() shippingAddress?: string;
  @IsOptional() @IsString() dateOfBirth?: string;
  @IsOptional() @IsString() childSizePreference?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsEnum(EntityStatus) status?: EntityStatus;
}

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer) private readonly repo: Repository<Customer>,
    @InjectRepository(Sale) private readonly saleRepo: Repository<Sale>,
    @InjectRepository(Payment) private readonly paymentRepo: Repository<Payment>,
    private readonly audit: AuditService,
  ) {}

  async list(query: PaginationQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const qb = this.repo.createQueryBuilder('c');

    if (query.search) {
      qb.andWhere(
        '(LOWER(c.name) LIKE :s OR LOWER(c.code) LIKE :s OR LOWER(COALESCE(c.email, \'\')) LIKE :s OR LOWER(COALESCE(c.phone, \'\')) LIKE :s)',
        { s: `%${query.search.trim().toLowerCase()}%` },
      );
    }
    if (query.status) {
      qb.andWhere('c.status = :status', { status: query.status });
    }

    const allowedSort: Record<string, string> = {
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

  async checkDuplicate(phone?: string, email?: string, excludeId?: string) {
    const matches: Customer[] = [];
    if (phone?.trim()) {
      const qb = this.repo
        .createQueryBuilder('c')
        .where('c.phone = :phone', { phone: phone.trim() });
      if (excludeId) qb.andWhere('c.id != :id', { id: excludeId });
      matches.push(...(await qb.getMany()));
    }
    if (email?.trim()) {
      const qb = this.repo
        .createQueryBuilder('c')
        .where('LOWER(c.email) = LOWER(:email)', { email: email.trim() });
      if (excludeId) qb.andWhere('c.id != :id', { id: excludeId });
      const found = await qb.getMany();
      for (const f of found) {
        if (!matches.some((m) => m.id === f.id)) matches.push(f);
      }
    }
    return matches;
  }

  async create(dto: CreateCustomerDto, actor: AuthUser) {
    const dups = await this.checkDuplicate(dto.phone, dto.email);
    if (dups.length > 0 && !dto.allowDuplicate) {
      throw new BadRequestException({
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

    const code =
      dto.code?.trim() ||
      generateDocNumber('CUST', (await this.repo.count()) + 1);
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
      status: dto.status ?? EntityStatus.ACTIVE,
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

  async findOne(id: string) {
    const customer = await this.repo.findOne({ where: { id } });
    if (!customer) throw new NotFoundException('Customer not found');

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
    const totalSpent = roundMoney(
      sales.reduce((sum, s) => sum + parseFloat(s.totalAmount), 0),
    );
    const totalPaid = roundMoney(
      sales.reduce((sum, s) => sum + parseFloat(s.paidAmount), 0),
    );
    const outstandingBalance = roundMoney(totalSpent - totalPaid);

    return {
      ...customer,
      summary: { totalOrders, totalSpent, totalPaid, outstandingBalance },
      sales,
      payments,
    };
  }

  async update(id: string, dto: UpdateCustomerDto, actor: AuthUser) {
    const customer = await this.repo.findOne({ where: { id } });
    if (!customer) throw new NotFoundException('Customer not found');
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

  async deactivate(id: string, actor: AuthUser) {
    return this.update(id, { status: EntityStatus.INACTIVE }, actor);
  }

  async exportCsv(query: PaginationQueryDto) {
    const res = await this.list({ ...query, page: 1, limit: 10000 });
    return buildCsv(
      ['Code', 'Name', 'Phone', 'Email', 'Status', 'Child Size Pref', 'Created At'],
      res.items.map((c) => [
        c.code,
        c.name,
        c.phone ?? '',
        c.email ?? '',
        c.status,
        c.childSizePreference ?? '',
        c.createdAt.toISOString(),
      ]),
    );
  }
}

@ApiTags('Customers')
@ApiBearerAuth()
@Controller('customers')
export class CustomersController {
  constructor(private readonly service: CustomersService) {}

  @Get()
  @RequirePermissions('customers:read')
  list(@Query() query: PaginationQueryDto) {
    return this.service.list(query);
  }

  @Get('export')
  @RequirePermissions('customers:read')
  async exportCsv(@Query() query: PaginationQueryDto, @Res() res: Response) {
    const csv = await this.service.exportCsv(query);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="kidfit-customers.csv"',
    );
    res.send(csv);
  }

  @Get(':id')
  @RequirePermissions('customers:read')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @RequirePermissions('customers:write')
  create(@Body() dto: CreateCustomerDto, @CurrentUser() actor: AuthUser) {
    return this.service.create(dto, actor);
  }

  @Patch(':id')
  @RequirePermissions('customers:write')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCustomerDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.update(id, dto, actor);
  }

  @Delete(':id')
  @RequirePermissions('customers:write')
  deactivate(@Param('id') id: string, @CurrentUser() actor: AuthUser) {
    return this.service.deactivate(id, actor);
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Customer, Sale, Payment])],
  providers: [CustomersService],
  controllers: [CustomersController],
  exports: [CustomersService],
})
export class CustomersModule {}
