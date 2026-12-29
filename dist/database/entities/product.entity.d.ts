import { EntityStatus } from '../../common/enums';
export declare class Category {
    id: string;
    name: string;
    slug: string | null;
    description: string | null;
    status: EntityStatus;
    products: Product[];
    createdAt: Date;
    updatedAt: Date;
}
export declare class Product {
    id: string;
    name: string;
    description: string | null;
    category: Category | null;
    categoryId: string | null;
    subcategory: string | null;
    brand: string | null;
    material: string | null;
    season: string | null;
    tags: string[] | null;
    taxCategory: string | null;
    taxRate: string;
    imageUrl: string | null;
    status: EntityStatus;
    variants: ProductVariant[];
    createdAt: Date;
    updatedAt: Date;
}
export declare class ProductVariant {
    id: string;
    product: Product;
    productId: string;
    sku: string;
    barcode: string | null;
    size: string;
    colour: string;
    costPrice: string;
    sellingPrice: string;
    mrp: string | null;
    reorderLevel: number;
    status: EntityStatus;
    createdAt: Date;
    updatedAt: Date;
}
