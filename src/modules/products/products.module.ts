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
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  Category,
  Product,
  ProductVariant,
  StockBalance,
} from '../../database/entities';
import { EntityStatus } from '../../common/enums';
import { PaginationQueryDto, toMoneyString } from '../../common/helpers';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import {
  AuthUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.module';

export class CreateCategoryDto {
  @IsString() name: string;
  @IsOptional() @IsString() description?: string;
}

export class VariantInputDto {
  @IsString() sku: string;
  @IsOptional() @IsString() barcode?: string;
  @IsString() size: string;
  @IsString() colour: string;
  @Type(() => Number) @IsNumber() @Min(0) costPrice: number;
  @Type(() => Number) @IsNumber() @Min(0) sellingPrice: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) mrp?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) reorderLevel?: number;
  @IsOptional() @IsEnum(EntityStatus) status?: EntityStatus;
}

export class CreateProductDto {
  @IsString() name: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsUUID() categoryId?: string;
  @IsOptional() @IsString() subcategory?: string;
  @IsOptional() @IsString() brand?: string;
  @IsOptional() @IsString() material?: string;
  @IsOptional() @IsString() season?: string;
  @IsOptional() @IsArray() tags?: string[];
  @IsOptional() @IsString() taxCategory?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) taxRate?: number;
  @IsOptional() @IsString() imageUrl?: string;
  @IsOptional() @IsEnum(EntityStatus) status?: EntityStatus;
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VariantInputDto)
  variants?: VariantInputDto[];
}

export class UpdateProductDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsUUID() categoryId?: string;
  @IsOptional() @IsString() subcategory?: string;
  @IsOptional() @IsString() brand?: string;
  @IsOptional() @IsString() material?: string;
  @IsOptional() @IsString() season?: string;
  @IsOptional() @IsArray() tags?: string[];
  @IsOptional() @IsString() taxCategory?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) taxRate?: number;
  @IsOptional() @IsString() imageUrl?: string;
  @IsOptional() @IsEnum(EntityStatus) status?: EntityStatus;
}

export class UpdateVariantDto {
  @IsOptional() @IsString() sku?: string;
  @IsOptional() @IsString() barcode?: string;
  @IsOptional() @IsString() size?: string;
  @IsOptional() @IsString() colour?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) costPrice?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) sellingPrice?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) mrp?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) reorderLevel?: number;
  @IsOptional() @IsEnum(EntityStatus) status?: EntityStatus;
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Category) private readonly catRepo: Repository<Category>,
    @InjectRepository(Product) private readonly prodRepo: Repository<Product>,
    @InjectRepository(ProductVariant)
    private readonly varRepo: Repository<ProductVariant>,
    @InjectRepository(StockBalance)
    private readonly balRepo: Repository<StockBalance>,
    private readonly audit: AuditService,
  ) {}

  listCategories() {
    return this.catRepo.find({ order: { name: 'ASC' } });
  }

  async createCategory(dto: CreateCategoryDto, actor: AuthUser) {
    const slug = dto.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const saved = await this.catRepo.save(
      this.catRepo.create({
        name: dto.name.trim(),
        slug,
        description: dto.description || null,
      }),
    );
    await this.audit.log({
      actor,
      action: 'CREATE',
      entity: 'Category',
      entityId: saved.id,
      metadata: { name: saved.name },
    });
    return saved;
  }

  async listProducts(query: PaginationQueryDto & { categoryId?: string }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const qb = this.prodRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.category', 'category')
      .leftJoinAndSelect('p.variants', 'variants');

    if (query.search) {
      const s = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(p.name) LIKE :s OR LOWER(COALESCE(variants.sku, \'\')) LIKE :s OR LOWER(COALESCE(variants.barcode, \'\')) LIKE :s)',
        { s },
      );
    }
    if (query.categoryId) {
      qb.andWhere('p.categoryId = :catId', { catId: query.categoryId });
    }
    if (query.status) {
      qb.andWhere('p.status = :status', { status: query.status });
    }
    qb.orderBy('p.createdAt', 'DESC');

    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    const variantIds = items.flatMap((p) => p.variants.map((v) => v.id));
    const balances = variantIds.length
      ? await this.balRepo
          .createQueryBuilder('b')
          .select('b.variantId', 'variantId')
          .addSelect('SUM(b.quantityOnHand)', 'qty')
          .where('b.variantId IN (:...ids)', { ids: variantIds })
          .groupBy('b.variantId')
          .getRawMany()
      : [];
    const stockMap = new Map<string, number>(
      balances.map((b) => [b.variantId, Number(b.qty) || 0]),
    );

    const enriched = items.map((p) => {
      const variants = p.variants.map((v) => ({
        ...v,
        totalStock: stockMap.get(v.id) ?? 0,
      }));
      const totalStock = variants.reduce((s, v) => s + v.totalStock, 0);
      const minPrice = variants.length
        ? Math.min(...variants.map((v) => parseFloat(v.sellingPrice)))
        : 0;
      const maxPrice = variants.length
        ? Math.max(...variants.map((v) => parseFloat(v.sellingPrice)))
        : 0;
      return { ...p, variants, totalStock, minPrice, maxPrice };
    });

    return {
      items: enriched,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findProduct(id: string) {
    const product = await this.prodRepo.findOne({
      where: { id },
      relations: ['category', 'variants'],
    });
    if (!product) throw new NotFoundException('Product not found');
    const balances = product.variants.length
      ? await this.balRepo
          .createQueryBuilder('b')
          .where('b.variantId IN (:...ids)', {
            ids: product.variants.map((v) => v.id),
          })
          .getMany()
      : [];
    const stockMap = new Map<string, number>();
    for (const b of balances) {
      stockMap.set(
        b.variantId,
        (stockMap.get(b.variantId) ?? 0) + b.quantityOnHand,
      );
    }
    return {
      ...product,
      variants: product.variants.map((v) => ({
        ...v,
        totalStock: stockMap.get(v.id) ?? 0,
      })),
    };
  }

  async createProduct(dto: CreateProductDto, actor: AuthUser) {
    const product = this.prodRepo.create({
      name: dto.name.trim(),
      description: dto.description || null,
      categoryId: dto.categoryId || null,
      subcategory: dto.subcategory || null,
      brand: dto.brand || 'KidFit',
      material: dto.material || null,
      season: dto.season || null,
      tags: dto.tags || null,
      taxCategory: dto.taxCategory || 'GST_APPAREL',
      taxRate: dto.taxRate !== undefined ? toMoneyString(dto.taxRate) : '12.00',
      imageUrl: dto.imageUrl || null,
      status: dto.status ?? EntityStatus.ACTIVE,
      variants: (dto.variants ?? []).map((v) =>
        this.varRepo.create({
          sku: v.sku.trim().toUpperCase(),
          barcode: v.barcode?.trim() || null,
          size: v.size.trim(),
          colour: v.colour.trim(),
          costPrice: toMoneyString(v.costPrice),
          sellingPrice: toMoneyString(v.sellingPrice),
          mrp: v.mrp !== undefined ? toMoneyString(v.mrp) : null,
          reorderLevel: v.reorderLevel ?? 5,
          status: v.status ?? EntityStatus.ACTIVE,
        }),
      ),
    });
    const saved = await this.prodRepo.save(product);
    await this.audit.log({
      actor,
      action: 'CREATE',
      entity: 'Product',
      entityId: saved.id,
      metadata: {
        name: saved.name,
        variantCount: saved.variants?.length ?? 0,
      },
    });
    return this.findProduct(saved.id);
  }

  async updateProduct(id: string, dto: UpdateProductDto, actor: AuthUser) {
    const product = await this.prodRepo.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');
    Object.assign(product, {
      ...dto,
      taxRate:
        dto.taxRate !== undefined ? toMoneyString(dto.taxRate) : product.taxRate,
    });
    await this.prodRepo.save(product);
    await this.audit.log({
      actor,
      action: 'UPDATE',
      entity: 'Product',
      entityId: id,
      metadata: { name: product.name },
    });
    return this.findProduct(id);
  }

  async addVariant(productId: string, dto: VariantInputDto, actor: AuthUser) {
    const product = await this.prodRepo.findOne({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product not found');
    const existingSku = await this.varRepo.findOne({
      where: { sku: dto.sku.trim().toUpperCase() },
    });
    if (existingSku) {
      throw new BadRequestException(`SKU ${dto.sku} already exists`);
    }
    const saved = await this.varRepo.save(
      this.varRepo.create({
        productId,
        sku: dto.sku.trim().toUpperCase(),
        barcode: dto.barcode?.trim() || null,
        size: dto.size.trim(),
        colour: dto.colour.trim(),
        costPrice: toMoneyString(dto.costPrice),
        sellingPrice: toMoneyString(dto.sellingPrice),
        mrp: dto.mrp !== undefined ? toMoneyString(dto.mrp) : null,
        reorderLevel: dto.reorderLevel ?? 5,
        status: dto.status ?? EntityStatus.ACTIVE,
      }),
    );
    await this.audit.log({
      actor,
      action: 'CREATE_VARIANT',
      entity: 'ProductVariant',
      entityId: saved.id,
      metadata: { productId, sku: saved.sku },
    });
    return saved;
  }

  async updateVariant(
    variantId: string,
    dto: UpdateVariantDto,
    actor: AuthUser,
  ) {
    const variant = await this.varRepo.findOne({ where: { id: variantId } });
    if (!variant) throw new NotFoundException('Variant not found');
    const oldSelling = variant.sellingPrice;
    Object.assign(variant, {
      sku: dto.sku ? dto.sku.trim().toUpperCase() : variant.sku,
      barcode: dto.barcode !== undefined ? dto.barcode || null : variant.barcode,
      size: dto.size?.trim() ?? variant.size,
      colour: dto.colour?.trim() ?? variant.colour,
      costPrice:
        dto.costPrice !== undefined
          ? toMoneyString(dto.costPrice)
          : variant.costPrice,
      sellingPrice:
        dto.sellingPrice !== undefined
          ? toMoneyString(dto.sellingPrice)
          : variant.sellingPrice,
      mrp: dto.mrp !== undefined ? toMoneyString(dto.mrp) : variant.mrp,
      reorderLevel: dto.reorderLevel ?? variant.reorderLevel,
      status: dto.status ?? variant.status,
    });
    const saved = await this.varRepo.save(variant);
    await this.audit.log({
      actor,
      action: oldSelling !== saved.sellingPrice ? 'PRICE_CHANGE' : 'UPDATE',
      entity: 'ProductVariant',
      entityId: saved.id,
      metadata: {
        sku: saved.sku,
        oldSellingPrice: oldSelling,
        newSellingPrice: saved.sellingPrice,
      },
    });
    return saved;
  }

  async listAllVariants(search?: string) {
    const qb = this.varRepo
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.product', 'p')
      .where('v.status = :st', { st: EntityStatus.ACTIVE });
    if (search) {
      const s = `%${search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(v.sku) LIKE :s OR LOWER(COALESCE(v.barcode, \'\')) LIKE :s OR LOWER(p.name) LIKE :s)',
        { s },
      );
    }
    const variants = await qb.orderBy('p.name', 'ASC').take(200).getMany();
    const ids = variants.map((v) => v.id);
    const balances = ids.length
      ? await this.balRepo
          .createQueryBuilder('b')
          .select('b.variantId', 'variantId')
          .addSelect('SUM(b.quantityOnHand)', 'qty')
          .where('b.variantId IN (:...ids)', { ids })
          .groupBy('b.variantId')
          .getRawMany()
      : [];
    const stockMap = new Map<string, number>(
      balances.map((b) => [b.variantId, Number(b.qty) || 0]),
    );
    return variants.map((v) => ({
      ...v,
      totalStock: stockMap.get(v.id) ?? 0,
    }));
  }

  async deactivateProduct(id: string, actor: AuthUser) {
    return this.updateProduct(id, { status: EntityStatus.INACTIVE }, actor);
  }
}

@ApiTags('Products & Categories')
@ApiBearerAuth()
@Controller()
export class ProductsController {
  constructor(private readonly service: ProductsService) {}

  @Get('categories')
  @RequirePermissions('products:read')
  listCategories() {
    return this.service.listCategories();
  }

  @Post('categories')
  @RequirePermissions('products:write')
  createCategory(
    @Body() dto: CreateCategoryDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.createCategory(dto, actor);
  }

  @Get('products')
  @RequirePermissions('products:read')
  listProducts(@Query() query: PaginationQueryDto & { categoryId?: string }) {
    return this.service.listProducts(query);
  }

  @Get('products/:id')
  @RequirePermissions('products:read')
  findProduct(@Param('id') id: string) {
    return this.service.findProduct(id);
  }

  @Post('products')
  @RequirePermissions('products:write')
  createProduct(
    @Body() dto: CreateProductDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.createProduct(dto, actor);
  }

  @Patch('products/:id')
  @RequirePermissions('products:write')
  updateProduct(
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.updateProduct(id, dto, actor);
  }

  @Delete('products/:id')
  @RequirePermissions('products:write')
  deactivateProduct(@Param('id') id: string, @CurrentUser() actor: AuthUser) {
    return this.service.deactivateProduct(id, actor);
  }

  @Post('products/:id/variants')
  @RequirePermissions('products:write')
  addVariant(
    @Param('id') id: string,
    @Body() dto: VariantInputDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.addVariant(id, dto, actor);
  }

  @Get('variants')
  @RequirePermissions('products:read')
  listAllVariants(@Query('search') search?: string) {
    return this.service.listAllVariants(search);
  }

  @Patch('variants/:id')
  @RequirePermissions('products:write')
  updateVariant(
    @Param('id') id: string,
    @Body() dto: UpdateVariantDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.updateVariant(id, dto, actor);
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([Category, Product, ProductVariant, StockBalance]),
  ],
  providers: [ProductsService],
  controllers: [ProductsController],
  exports: [ProductsService],
})
export class ProductsModule {}
