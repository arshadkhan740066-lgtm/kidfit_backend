import { DataSource, Repository } from 'typeorm';
import { Customer, Payment, Sale, SaleItem } from '../../database/entities';
import { PaymentMethod, PaymentStatus, SaleStatus } from '../../common/enums';
import { PaginationQueryDto } from '../../common/helpers';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.module';
import { InventoryService } from '../inventory/inventory.module';
export declare class SaleItemInputDto {
    variantId: string;
    quantity: number;
    unitPrice?: number;
    discountAmount?: number;
}
export declare class CreateSaleDto {
    customerId?: string;
    locationId?: string;
    saleDate?: string;
    discountAmount?: number;
    shippingAmount?: number;
    notes?: string;
    confirmImmediately?: boolean;
    items: SaleItemInputDto[];
}
export declare class RecordPaymentDto {
    accountId: string;
    amount: number;
    method: PaymentMethod;
    paymentDate?: string;
    reference?: string;
    notes?: string;
    idempotencyKey?: string;
}
export declare class SalesService {
    private readonly repo;
    private readonly inventory;
    private readonly dataSource;
    private readonly audit;
    constructor(repo: Repository<Sale>, inventory: InventoryService, dataSource: DataSource, audit: AuditService);
    list(query: PaginationQueryDto): Promise<{
        items: Sale[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findOne(id: string): Promise<{
        payments: Payment[];
        id: string;
        invoiceNumber: string;
        customer: Customer | null;
        customerId: string | null;
        customerNameSnapshot: string;
        location: import("../../database/entities").Location;
        locationId: string;
        saleDate: string;
        status: SaleStatus;
        paymentStatus: PaymentStatus;
        stockDeducted: boolean;
        subtotal: string;
        discountAmount: string;
        taxAmount: string;
        shippingAmount: string;
        roundingAmount: string;
        totalAmount: string;
        paidAmount: string;
        notes: string | null;
        confirmIdempotencyKey: string | null;
        createdBy: import("../../database/entities").User | null;
        createdById: string | null;
        items: SaleItem[];
        createdAt: Date;
        updatedAt: Date;
    }>;
    create(dto: CreateSaleDto, actor: AuthUser): Promise<Sale>;
    confirmSale(saleId: string, idempotencyKey: string | undefined, actor: AuthUser): Promise<Sale>;
    updateStatus(id: string, status: SaleStatus, actor: AuthUser): Promise<Sale>;
    recordPayment(saleId: string, dto: RecordPaymentDto, actor: AuthUser): Promise<Payment>;
}
export declare class SalesController {
    private readonly service;
    constructor(service: SalesService);
    list(query: PaginationQueryDto): Promise<{
        items: Sale[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findOne(id: string): Promise<{
        payments: Payment[];
        id: string;
        invoiceNumber: string;
        customer: Customer | null;
        customerId: string | null;
        customerNameSnapshot: string;
        location: import("../../database/entities").Location;
        locationId: string;
        saleDate: string;
        status: SaleStatus;
        paymentStatus: PaymentStatus;
        stockDeducted: boolean;
        subtotal: string;
        discountAmount: string;
        taxAmount: string;
        shippingAmount: string;
        roundingAmount: string;
        totalAmount: string;
        paidAmount: string;
        notes: string | null;
        confirmIdempotencyKey: string | null;
        createdBy: import("../../database/entities").User | null;
        createdById: string | null;
        items: SaleItem[];
        createdAt: Date;
        updatedAt: Date;
    }>;
    create(dto: CreateSaleDto, actor: AuthUser): Promise<Sale>;
    confirm(id: string, idempotencyKey: string | undefined, actor: AuthUser): Promise<Sale>;
    updateStatus(id: string, status: SaleStatus, actor: AuthUser): Promise<Sale>;
    recordPayment(id: string, dto: RecordPaymentDto, actor: AuthUser): Promise<Payment>;
}
export declare class SalesModule {
}
