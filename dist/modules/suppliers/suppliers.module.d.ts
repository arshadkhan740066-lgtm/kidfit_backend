import { Repository } from 'typeorm';
import { Payment, Purchase, Supplier } from '../../database/entities';
import { EntityStatus } from '../../common/enums';
import { PaginationQueryDto } from '../../common/helpers';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.module';
export declare class CreateSupplierDto {
    code?: string;
    businessName: string;
    contactPerson?: string;
    phone?: string;
    email?: string;
    address?: string;
    taxId?: string;
    paymentTerms?: string;
    notes?: string;
    status?: EntityStatus;
    allowDuplicate?: boolean;
}
export declare class UpdateSupplierDto {
    businessName?: string;
    contactPerson?: string;
    phone?: string;
    email?: string;
    address?: string;
    taxId?: string;
    paymentTerms?: string;
    notes?: string;
    status?: EntityStatus;
}
export declare class SuppliersService {
    private readonly repo;
    private readonly purchaseRepo;
    private readonly paymentRepo;
    private readonly audit;
    constructor(repo: Repository<Supplier>, purchaseRepo: Repository<Purchase>, paymentRepo: Repository<Payment>, audit: AuditService);
    list(query: PaginationQueryDto): Promise<{
        items: Supplier[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    create(dto: CreateSupplierDto, actor: AuthUser): Promise<Supplier>;
    findOne(id: string): Promise<{
        summary: {
            totalOrders: number;
            totalPurchased: number;
            totalPaid: number;
            outstandingPayable: number;
        };
        purchases: Purchase[];
        payments: Payment[];
        id: string;
        code: string;
        businessName: string;
        contactPerson: string | null;
        phone: string | null;
        email: string | null;
        address: string | null;
        taxId: string | null;
        paymentTerms: string | null;
        notes: string | null;
        status: EntityStatus;
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(id: string, dto: UpdateSupplierDto, actor: AuthUser): Promise<Supplier>;
    deactivate(id: string, actor: AuthUser): Promise<Supplier>;
}
export declare class SuppliersController {
    private readonly service;
    constructor(service: SuppliersService);
    list(query: PaginationQueryDto): Promise<{
        items: Supplier[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findOne(id: string): Promise<{
        summary: {
            totalOrders: number;
            totalPurchased: number;
            totalPaid: number;
            outstandingPayable: number;
        };
        purchases: Purchase[];
        payments: Payment[];
        id: string;
        code: string;
        businessName: string;
        contactPerson: string | null;
        phone: string | null;
        email: string | null;
        address: string | null;
        taxId: string | null;
        paymentTerms: string | null;
        notes: string | null;
        status: EntityStatus;
        createdAt: Date;
        updatedAt: Date;
    }>;
    create(dto: CreateSupplierDto, actor: AuthUser): Promise<Supplier>;
    update(id: string, dto: UpdateSupplierDto, actor: AuthUser): Promise<Supplier>;
    deactivate(id: string, actor: AuthUser): Promise<Supplier>;
}
export declare class SuppliersModule {
}
