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
exports.ProductsModule = exports.ProductsController = exports.ProductsService = exports.UpdateVariantDto = exports.UpdateProductDto = exports.CreateProductDto = exports.VariantInputDto = exports.CreateCategoryDto = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
const entities_1 = require("../../database/entities");
const enums_1 = require("../../common/enums");
const helpers_1 = require("../../common/helpers");
const permissions_decorator_1 = require("../../common/decorators/permissions.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const audit_module_1 = require("../audit/audit.module");
class CreateCategoryDto {
    name;
    description;
}
exports.CreateCategoryDto = CreateCategoryDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCategoryDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCategoryDto.prototype, "description", void 0);
class VariantInputDto {
    sku;
    barcode;
    size;
    colour;
    costPrice;
    sellingPrice;
    mrp;
    reorderLevel;
    status;
}
exports.VariantInputDto = VariantInputDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], VariantInputDto.prototype, "sku", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], VariantInputDto.prototype, "barcode", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], VariantInputDto.prototype, "size", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], VariantInputDto.prototype, "colour", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], VariantInputDto.prototype, "costPrice", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], VariantInputDto.prototype, "sellingPrice", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], VariantInputDto.prototype, "mrp", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], VariantInputDto.prototype, "reorderLevel", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.EntityStatus),
    __metadata("design:type", String)
], VariantInputDto.prototype, "status", void 0);
class CreateProductDto {
    name;
    description;
    categoryId;
    subcategory;
    brand;
    material;
    season;
    tags;
    taxCategory;
    taxRate;
    imageUrl;
    status;
    variants;
}
exports.CreateProductDto = CreateProductDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "categoryId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "subcategory", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "brand", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "material", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "season", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], CreateProductDto.prototype, "tags", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "taxCategory", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "taxRate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "imageUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.EntityStatus),
    __metadata("design:type", String)
], CreateProductDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => VariantInputDto),
    __metadata("design:type", Array)
], CreateProductDto.prototype, "variants", void 0);
class UpdateProductDto {
    name;
    description;
    categoryId;
    subcategory;
    brand;
    material;
    season;
    tags;
    taxCategory;
    taxRate;
    imageUrl;
    status;
}
exports.UpdateProductDto = UpdateProductDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "categoryId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "subcategory", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "brand", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "material", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "season", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], UpdateProductDto.prototype, "tags", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "taxCategory", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateProductDto.prototype, "taxRate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "imageUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.EntityStatus),
    __metadata("design:type", String)
], UpdateProductDto.prototype, "status", void 0);
class UpdateVariantDto {
    sku;
    barcode;
    size;
    colour;
    costPrice;
    sellingPrice;
    mrp;
    reorderLevel;
    status;
}
exports.UpdateVariantDto = UpdateVariantDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVariantDto.prototype, "sku", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVariantDto.prototype, "barcode", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVariantDto.prototype, "size", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVariantDto.prototype, "colour", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateVariantDto.prototype, "costPrice", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateVariantDto.prototype, "sellingPrice", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateVariantDto.prototype, "mrp", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateVariantDto.prototype, "reorderLevel", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.EntityStatus),
    __metadata("design:type", String)
], UpdateVariantDto.prototype, "status", void 0);
let ProductsService = class ProductsService {
    catRepo;
    prodRepo;
    varRepo;
    balRepo;
    audit;
    constructor(catRepo, prodRepo, varRepo, balRepo, audit) {
        this.catRepo = catRepo;
        this.prodRepo = prodRepo;
        this.varRepo = varRepo;
        this.balRepo = balRepo;
        this.audit = audit;
    }
    listCategories() {
        return this.catRepo.find({ order: { name: 'ASC' } });
    }
    async createCategory(dto, actor) {
        const slug = dto.name
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-');
        const saved = await this.catRepo.save(this.catRepo.create({
            name: dto.name.trim(),
            slug,
            description: dto.description || null,
        }));
        await this.audit.log({
            actor,
            action: 'CREATE',
            entity: 'Category',
            entityId: saved.id,
            metadata: { name: saved.name },
        });
        return saved;
    }
    async listProducts(query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const qb = this.prodRepo
            .createQueryBuilder('p')
            .leftJoinAndSelect('p.category', 'category')
            .leftJoinAndSelect('p.variants', 'variants');
        if (query.search) {
            const s = `%${query.search.trim().toLowerCase()}%`;
            qb.andWhere('(LOWER(p.name) LIKE :s OR LOWER(COALESCE(variants.sku, \'\')) LIKE :s OR LOWER(COALESCE(variants.barcode, \'\')) LIKE :s)', { s });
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
        const stockMap = new Map(balances.map((b) => [b.variantId, Number(b.qty) || 0]));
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
    async findProduct(id) {
        const product = await this.prodRepo.findOne({
            where: { id },
            relations: ['category', 'variants'],
        });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        const balances = product.variants.length
            ? await this.balRepo
                .createQueryBuilder('b')
                .where('b.variantId IN (:...ids)', {
                ids: product.variants.map((v) => v.id),
            })
                .getMany()
            : [];
        const stockMap = new Map();
        for (const b of balances) {
            stockMap.set(b.variantId, (stockMap.get(b.variantId) ?? 0) + b.quantityOnHand);
        }
        return {
            ...product,
            variants: product.variants.map((v) => ({
                ...v,
                totalStock: stockMap.get(v.id) ?? 0,
            })),
        };
    }
    async createProduct(dto, actor) {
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
            taxRate: dto.taxRate !== undefined ? (0, helpers_1.toMoneyString)(dto.taxRate) : '12.00',
            imageUrl: dto.imageUrl || null,
            status: dto.status ?? enums_1.EntityStatus.ACTIVE,
            variants: (dto.variants ?? []).map((v) => this.varRepo.create({
                sku: v.sku.trim().toUpperCase(),
                barcode: v.barcode?.trim() || null,
                size: v.size.trim(),
                colour: v.colour.trim(),
                costPrice: (0, helpers_1.toMoneyString)(v.costPrice),
                sellingPrice: (0, helpers_1.toMoneyString)(v.sellingPrice),
                mrp: v.mrp !== undefined ? (0, helpers_1.toMoneyString)(v.mrp) : null,
                reorderLevel: v.reorderLevel ?? 5,
                status: v.status ?? enums_1.EntityStatus.ACTIVE,
            })),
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
    async updateProduct(id, dto, actor) {
        const product = await this.prodRepo.findOne({ where: { id } });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        Object.assign(product, {
            ...dto,
            taxRate: dto.taxRate !== undefined ? (0, helpers_1.toMoneyString)(dto.taxRate) : product.taxRate,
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
    async addVariant(productId, dto, actor) {
        const product = await this.prodRepo.findOne({ where: { id: productId } });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        const existingSku = await this.varRepo.findOne({
            where: { sku: dto.sku.trim().toUpperCase() },
        });
        if (existingSku) {
            throw new common_1.BadRequestException(`SKU ${dto.sku} already exists`);
        }
        const saved = await this.varRepo.save(this.varRepo.create({
            productId,
            sku: dto.sku.trim().toUpperCase(),
            barcode: dto.barcode?.trim() || null,
            size: dto.size.trim(),
            colour: dto.colour.trim(),
            costPrice: (0, helpers_1.toMoneyString)(dto.costPrice),
            sellingPrice: (0, helpers_1.toMoneyString)(dto.sellingPrice),
            mrp: dto.mrp !== undefined ? (0, helpers_1.toMoneyString)(dto.mrp) : null,
            reorderLevel: dto.reorderLevel ?? 5,
            status: dto.status ?? enums_1.EntityStatus.ACTIVE,
        }));
        await this.audit.log({
            actor,
            action: 'CREATE_VARIANT',
            entity: 'ProductVariant',
            entityId: saved.id,
            metadata: { productId, sku: saved.sku },
        });
        return saved;
    }
    async updateVariant(variantId, dto, actor) {
        const variant = await this.varRepo.findOne({ where: { id: variantId } });
        if (!variant)
            throw new common_1.NotFoundException('Variant not found');
        const oldSelling = variant.sellingPrice;
        Object.assign(variant, {
            sku: dto.sku ? dto.sku.trim().toUpperCase() : variant.sku,
            barcode: dto.barcode !== undefined ? dto.barcode || null : variant.barcode,
            size: dto.size?.trim() ?? variant.size,
            colour: dto.colour?.trim() ?? variant.colour,
            costPrice: dto.costPrice !== undefined
                ? (0, helpers_1.toMoneyString)(dto.costPrice)
                : variant.costPrice,
            sellingPrice: dto.sellingPrice !== undefined
                ? (0, helpers_1.toMoneyString)(dto.sellingPrice)
                : variant.sellingPrice,
            mrp: dto.mrp !== undefined ? (0, helpers_1.toMoneyString)(dto.mrp) : variant.mrp,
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
    async listAllVariants(search) {
        const qb = this.varRepo
            .createQueryBuilder('v')
            .leftJoinAndSelect('v.product', 'p')
            .where('v.status = :st', { st: enums_1.EntityStatus.ACTIVE });
        if (search) {
            const s = `%${search.trim().toLowerCase()}%`;
            qb.andWhere('(LOWER(v.sku) LIKE :s OR LOWER(COALESCE(v.barcode, \'\')) LIKE :s OR LOWER(p.name) LIKE :s)', { s });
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
        const stockMap = new Map(balances.map((b) => [b.variantId, Number(b.qty) || 0]));
        return variants.map((v) => ({
            ...v,
            totalStock: stockMap.get(v.id) ?? 0,
        }));
    }
    async deactivateProduct(id, actor) {
        return this.updateProduct(id, { status: enums_1.EntityStatus.INACTIVE }, actor);
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Category)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Product)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.ProductVariant)),
    __param(3, (0, typeorm_1.InjectRepository)(entities_1.StockBalance)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        audit_module_1.AuditService])
], ProductsService);
let ProductsController = class ProductsController {
    service;
    constructor(service) {
        this.service = service;
    }
    listCategories() {
        return this.service.listCategories();
    }
    createCategory(dto, actor) {
        return this.service.createCategory(dto, actor);
    }
    listProducts(query) {
        return this.service.listProducts(query);
    }
    findProduct(id) {
        return this.service.findProduct(id);
    }
    createProduct(dto, actor) {
        return this.service.createProduct(dto, actor);
    }
    updateProduct(id, dto, actor) {
        return this.service.updateProduct(id, dto, actor);
    }
    deactivateProduct(id, actor) {
        return this.service.deactivateProduct(id, actor);
    }
    addVariant(id, dto, actor) {
        return this.service.addVariant(id, dto, actor);
    }
    listAllVariants(search) {
        return this.service.listAllVariants(search);
    }
    updateVariant(id, dto, actor) {
        return this.service.updateVariant(id, dto, actor);
    }
};
exports.ProductsController = ProductsController;
__decorate([
    (0, common_1.Get)('categories'),
    (0, permissions_decorator_1.RequirePermissions)('products:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "listCategories", null);
__decorate([
    (0, common_1.Post)('categories'),
    (0, permissions_decorator_1.RequirePermissions)('products:write'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateCategoryDto, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "createCategory", null);
__decorate([
    (0, common_1.Get)('products'),
    (0, permissions_decorator_1.RequirePermissions)('products:read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "listProducts", null);
__decorate([
    (0, common_1.Get)('products/:id'),
    (0, permissions_decorator_1.RequirePermissions)('products:read'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "findProduct", null);
__decorate([
    (0, common_1.Post)('products'),
    (0, permissions_decorator_1.RequirePermissions)('products:write'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateProductDto, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "createProduct", null);
__decorate([
    (0, common_1.Patch)('products/:id'),
    (0, permissions_decorator_1.RequirePermissions)('products:write'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateProductDto, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "updateProduct", null);
__decorate([
    (0, common_1.Delete)('products/:id'),
    (0, permissions_decorator_1.RequirePermissions)('products:write'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "deactivateProduct", null);
__decorate([
    (0, common_1.Post)('products/:id/variants'),
    (0, permissions_decorator_1.RequirePermissions)('products:write'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, VariantInputDto, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "addVariant", null);
__decorate([
    (0, common_1.Get)('variants'),
    (0, permissions_decorator_1.RequirePermissions)('products:read'),
    __param(0, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "listAllVariants", null);
__decorate([
    (0, common_1.Patch)('variants/:id'),
    (0, permissions_decorator_1.RequirePermissions)('products:write'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateVariantDto, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "updateVariant", null);
exports.ProductsController = ProductsController = __decorate([
    (0, swagger_1.ApiTags)('Products & Categories'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [ProductsService])
], ProductsController);
let ProductsModule = class ProductsModule {
};
exports.ProductsModule = ProductsModule;
exports.ProductsModule = ProductsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([entities_1.Category, entities_1.Product, entities_1.ProductVariant, entities_1.StockBalance]),
        ],
        providers: [ProductsService],
        controllers: [ProductsController],
        exports: [ProductsService],
    })
], ProductsModule);
//# sourceMappingURL=products.module.js.map