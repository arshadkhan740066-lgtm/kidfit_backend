import { DataSource, EntityManager, Repository } from 'typeorm';
import { Location, StockBalance, StockMovement } from '../../database/entities';
import { StockMovementType } from '../../common/enums';
import { PaginationQueryDto } from '../../common/helpers';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.module';
export declare class StockAdjustmentDto {
    variantId: string;
    locationId?: string;
    quantityDelta: number;
    type?: StockMovementType;
    reason: string;
}
export declare class InventoryService {
    private readonly locRepo;
    private readonly balRepo;
    private readonly movRepo;
    private readonly dataSource;
    private readonly audit;
    constructor(locRepo: Repository<Location>, balRepo: Repository<StockBalance>, movRepo: Repository<StockMovement>, dataSource: DataSource, audit: AuditService);
    getDefaultLocation(manager?: EntityManager): Promise<Location>;
    listLocations(): Promise<Location[]>;
    applyStockChange(manager: EntityManager, params: {
        variantId: string;
        locationId: string;
        quantityDelta: number;
        type: StockMovementType;
        referenceType?: string;
        referenceId?: string;
        reason?: string;
        actorId?: string | null;
        damagedDelta?: number;
        allowNegative?: boolean;
    }): Promise<{
        balance: StockBalance;
        movement: StockMovement;
    }>;
    getOverview(): Promise<{
        totalStock: number;
        lowStockCount: number;
        outOfStockCount: number;
        inStockCount: number;
        inventoryValue: number;
        totalSkus: number;
    }>;
    listBalances(query: PaginationQueryDto & {
        locationId?: string;
        filter?: string;
    }): Promise<{
        items: StockBalance[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getLowStock(): Promise<StockBalance[]>;
    listMovements(query: PaginationQueryDto & {
        variantId?: string;
    }): Promise<{
        items: StockMovement[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    adjustStock(dto: StockAdjustmentDto, actor: AuthUser): Promise<{
        balance: StockBalance;
        movement: StockMovement;
    }>;
}
export declare class InventoryController {
    private readonly service;
    constructor(service: InventoryService);
    listLocations(): Promise<Location[]>;
    getOverview(): Promise<{
        totalStock: number;
        lowStockCount: number;
        outOfStockCount: number;
        inStockCount: number;
        inventoryValue: number;
        totalSkus: number;
    }>;
    listBalances(query: PaginationQueryDto & {
        locationId?: string;
        filter?: string;
    }): Promise<{
        items: StockBalance[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getLowStock(): Promise<StockBalance[]>;
    listMovements(query: PaginationQueryDto & {
        variantId?: string;
    }): Promise<{
        items: StockMovement[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    adjustStock(dto: StockAdjustmentDto, actor: AuthUser): Promise<{
        balance: StockBalance;
        movement: StockMovement;
    }>;
}
export declare class InventoryModule {
}
