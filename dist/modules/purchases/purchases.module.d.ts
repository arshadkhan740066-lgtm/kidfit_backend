import { DataSource, Repository } from 'typeorm';
import { GoodsReceipt, Payment, Purchase } from '../../database/entities';
import { PaymentMethod, PurchaseStatus } from '../../common/enums';
import { PaginationQueryDto } from '../../common/helpers';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.module';
import { InventoryService } from '../inventory/inventory.module';
export declare class PurchaseItemInputDto {
    variantId: string;
    orderedQty: number;
    unitCost: number;
    discountAmount?: number;
    taxRate?: number;
}
export declare class CreatePurchaseDto {
    supplierId: string;
    locationId?: string;
    orderDate?: string;
    expectedDate?: string;
    dueDate?: string;
    supplierInvoiceRef?: string;
    notes?: string;
    status?: PurchaseStatus;
    items: PurchaseItemInputDto[];
}
export declare class ReceiptItemInputDto {
    purchaseItemId: string;
    receivedQty: number;
    damagedQty?: number;
    notes?: string;
}
export declare class CreateGoodsReceiptDto {
    idempotencyKey?: string;
    notes?: string;
    items: ReceiptItemInputDto[];
}
export declare class PurchasePaymentDto {
    accountId: string;
    amount: number;
    method: PaymentMethod;
    paymentDate?: string;
    reference?: string;
    notes?: string;
    idempotencyKey?: string;
}
export declare class PurchasesService {
    private readonly repo;
    private readonly inventory;
    private readonly dataSource;
    private readonly audit;
    constructor(repo: Repository<Purchase>, inventory: InventoryService, dataSource: DataSource, audit: AuditService);
    list(query: PaginationQueryDto): Promise<{
        items: Purchase[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findOne(id: string): Promise<Purchase>;
    create(dto: CreatePurchaseDto, actor: AuthUser): Promise<Purchase>;
    updateStatus(id: string, status: PurchaseStatus, actor: AuthUser): Promise<Purchase>;
    receiveGoods(purchaseId: string, dto: CreateGoodsReceiptDto, actor: AuthUser): Promise<Purchase | {
        receipt: GoodsReceipt;
        purchase: Purchase;
    }>;
    recordPayment(purchaseId: string, dto: PurchasePaymentDto, actor: AuthUser): Promise<Payment>;
}
export declare class PurchasesController {
    private readonly service;
    constructor(service: PurchasesService);
    list(query: PaginationQueryDto): Promise<{
        items: Purchase[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findOne(id: string): Promise<Purchase>;
    create(dto: CreatePurchaseDto, actor: AuthUser): Promise<Purchase>;
    updateStatus(id: string, status: PurchaseStatus, actor: AuthUser): Promise<Purchase>;
    receiveGoods(id: string, dto: CreateGoodsReceiptDto, actor: AuthUser): Promise<Purchase | {
        receipt: GoodsReceipt;
        purchase: Purchase;
    }>;
    recordPayment(id: string, dto: PurchasePaymentDto, actor: AuthUser): Promise<Payment>;
}
export declare class PurchasesModule {
}
