import { Response } from 'express';
import { Repository } from 'typeorm';
import { Customer, Payment, Sale } from '../../database/entities';
import { EntityStatus } from '../../common/enums';
import { PaginationQueryDto } from '../../common/helpers';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.module';
export declare class CreateCustomerDto {
    code?: string;
    name: string;
    phone?: string;
    email?: string;
    billingAddress?: string;
    shippingAddress?: string;
    dateOfBirth?: string;
    childSizePreference?: string;
    notes?: string;
    status?: EntityStatus;
    allowDuplicate?: boolean;
}
export declare class UpdateCustomerDto {
    name?: string;
    phone?: string;
    email?: string;
    billingAddress?: string;
    shippingAddress?: string;
    dateOfBirth?: string;
    childSizePreference?: string;
    notes?: string;
    status?: EntityStatus;
}
export declare class CustomersService {
    private readonly repo;
    private readonly saleRepo;
    private readonly paymentRepo;
    private readonly audit;
    constructor(repo: Repository<Customer>, saleRepo: Repository<Sale>, paymentRepo: Repository<Payment>, audit: AuditService);
    list(query: PaginationQueryDto): Promise<{
        items: Customer[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    checkDuplicate(phone?: string, email?: string, excludeId?: string): Promise<Customer[]>;
    create(dto: CreateCustomerDto, actor: AuthUser): Promise<Customer>;
    findOne(id: string): Promise<{
        summary: {
            totalOrders: number;
            totalSpent: number;
            totalPaid: number;
            outstandingBalance: number;
        };
        sales: Sale[];
        payments: Payment[];
        id: string;
        code: string;
        name: string;
        phone: string | null;
        email: string | null;
        billingAddress: string | null;
        shippingAddress: string | null;
        dateOfBirth: string | null;
        childSizePreference: string | null;
        notes: string | null;
        status: EntityStatus;
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(id: string, dto: UpdateCustomerDto, actor: AuthUser): Promise<Customer>;
    deactivate(id: string, actor: AuthUser): Promise<Customer>;
    exportCsv(query: PaginationQueryDto): Promise<string>;
}
export declare class CustomersController {
    private readonly service;
    constructor(service: CustomersService);
    list(query: PaginationQueryDto): Promise<{
        items: Customer[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    exportCsv(query: PaginationQueryDto, res: Response): Promise<void>;
    findOne(id: string): Promise<{
        summary: {
            totalOrders: number;
            totalSpent: number;
            totalPaid: number;
            outstandingBalance: number;
        };
        sales: Sale[];
        payments: Payment[];
        id: string;
        code: string;
        name: string;
        phone: string | null;
        email: string | null;
        billingAddress: string | null;
        shippingAddress: string | null;
        dateOfBirth: string | null;
        childSizePreference: string | null;
        notes: string | null;
        status: EntityStatus;
        createdAt: Date;
        updatedAt: Date;
    }>;
    create(dto: CreateCustomerDto, actor: AuthUser): Promise<Customer>;
    update(id: string, dto: UpdateCustomerDto, actor: AuthUser): Promise<Customer>;
    deactivate(id: string, actor: AuthUser): Promise<Customer>;
}
export declare class CustomersModule {
}
