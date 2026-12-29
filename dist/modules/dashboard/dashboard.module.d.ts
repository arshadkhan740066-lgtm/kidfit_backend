import { Repository } from 'typeorm';
import { AuditLog, Customer, Expense, Notification, Product, Sale, SaleItem, StockBalance } from '../../database/entities';
export declare class DashboardService {
    private readonly custRepo;
    private readonly prodRepo;
    private readonly saleRepo;
    private readonly saleItemRepo;
    private readonly balRepo;
    private readonly expRepo;
    private readonly notifRepo;
    private readonly auditRepo;
    constructor(custRepo: Repository<Customer>, prodRepo: Repository<Product>, saleRepo: Repository<Sale>, saleItemRepo: Repository<SaleItem>, balRepo: Repository<StockBalance>, expRepo: Repository<Expense>, notifRepo: Repository<Notification>, auditRepo: Repository<AuditLog>);
    getSummary(range?: string): Promise<{
        kpis: {
            totalCustomers: number;
            totalSalesRevenue: number;
            periodRevenue: number;
            totalProducts: number;
            totalOrders: number;
            pendingOrders: number;
            lowStockCount: number;
            outOfStockCount: number;
            totalStockUnits: number;
            totalExpenses: number;
            unreadNotifications: number;
        };
        salesSeries: {
            label: string;
            sales: number;
            orders: number;
        }[];
        topProducts: {
            name: string;
            sku: string;
            qty: number;
            revenue: number;
        }[];
        lowStockItems: {
            variantId: string;
            sku: string;
            productName: string;
            size: string;
            colour: string;
            quantityOnHand: number;
            reorderLevel: number;
        }[];
        recentActivities: AuditLog[];
    }>;
}
export declare class DashboardController {
    private readonly service;
    constructor(service: DashboardService);
    summary(range?: string): Promise<{
        kpis: {
            totalCustomers: number;
            totalSalesRevenue: number;
            periodRevenue: number;
            totalProducts: number;
            totalOrders: number;
            pendingOrders: number;
            lowStockCount: number;
            outOfStockCount: number;
            totalStockUnits: number;
            totalExpenses: number;
            unreadNotifications: number;
        };
        salesSeries: {
            label: string;
            sales: number;
            orders: number;
        }[];
        topProducts: {
            name: string;
            sku: string;
            qty: number;
            revenue: number;
        }[];
        lowStockItems: {
            variantId: string;
            sku: string;
            productName: string;
            size: string;
            colour: string;
            quantityOnHand: number;
            reorderLevel: number;
        }[];
        recentActivities: AuditLog[];
    }>;
}
export declare class DashboardModule {
}
