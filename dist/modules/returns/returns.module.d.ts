import { DataSource, Repository } from 'typeorm';
import { ReturnRecord } from '../../database/entities';
import { ReturnDisposition } from '../../common/enums';
import { PaginationQueryDto } from '../../common/helpers';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.module';
import { InventoryService } from '../inventory/inventory.module';
export declare class ReturnItemInputDto {
    saleItemId: string;
    quantity: number;
    condition: string;
    exchangeVariantId?: string;
}
export declare class CreateReturnDto {
    saleId: string;
    reason: string;
    disposition: ReturnDisposition;
    inspected?: boolean;
    refundAccountId?: string;
    refundAmount?: number;
    notes?: string;
    items: ReturnItemInputDto[];
}
export declare class ReturnsService {
    private readonly repo;
    private readonly inventory;
    private readonly dataSource;
    private readonly audit;
    constructor(repo: Repository<ReturnRecord>, inventory: InventoryService, dataSource: DataSource, audit: AuditService);
    list(query: PaginationQueryDto): Promise<{
        items: ReturnRecord[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    create(dto: CreateReturnDto, actor: AuthUser): Promise<ReturnRecord>;
}
export declare class ReturnsController {
    private readonly service;
    constructor(service: ReturnsService);
    list(query: PaginationQueryDto): Promise<{
        items: ReturnRecord[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    create(dto: CreateReturnDto, actor: AuthUser): Promise<ReturnRecord>;
}
export declare class ReturnsModule {
}
