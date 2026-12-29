import { Response } from 'express';
import { Repository } from 'typeorm';
import { Expense, Purchase, Sale, SaleItem, StockBalance } from '../../database/entities';
export declare class ReportsService {
    private readonly saleRepo;
    private readonly saleItemRepo;
    private readonly purchaseRepo;
    private readonly balRepo;
    private readonly expRepo;
    constructor(saleRepo: Repository<Sale>, saleItemRepo: Repository<SaleItem>, purchaseRepo: Repository<Purchase>, balRepo: Repository<StockBalance>, expRepo: Repository<Expense>);
    salesReport(from?: string, to?: string): Promise<{
        summary: {
            orderCount: number;
            totalRevenue: number;
            totalCollected: number;
            totalDue: number;
            totalTax: number;
            totalDiscount: number;
        };
        series: {
            date: string;
            revenue: number;
            orders: number;
        }[];
        rows: Sale[];
    }>;
    purchaseReport(from?: string, to?: string): Promise<{
        summary: {
            orderCount: number;
            totalAmount: number;
            totalPaid: number;
            totalPayable: number;
        };
        rows: Purchase[];
    }>;
    inventoryReport(): Promise<{
        summary: {
            skuCount: number;
            totalUnits: number;
            totalCostValue: number;
            totalRetailValue: number;
            lowStockCount: number;
            valuationMethod: string;
        };
        rows: {
            id: string;
            sku: string;
            productName: string;
            category: string;
            size: string;
            colour: string;
            location: string;
            quantityOnHand: number;
            reorderLevel: number;
            costPrice: string;
            sellingPrice: string;
            costValue: number;
        }[];
    }>;
    financialReport(from?: string, to?: string): Promise<{
        summary: {
            revenue: number;
            collected: number;
            receivables: number;
            purchases: number;
            payables: number;
            expenses: number;
            estimatedCogs: number;
            grossProfitEstimate: number;
            netProfitEstimate: number;
            note: string;
        };
        expenses: Expense[];
    }>;
    productPerformance(): Promise<{
        productName: string;
        sku: string;
        unitsSold: number;
        revenue: number;
        cost: number;
        grossMargin: number;
    }[]>;
    exportSalesCsv(from?: string, to?: string): Promise<string>;
}
export declare class ReportsController {
    private readonly service;
    constructor(service: ReportsService);
    sales(from?: string, to?: string): Promise<{
        summary: {
            orderCount: number;
            totalRevenue: number;
            totalCollected: number;
            totalDue: number;
            totalTax: number;
            totalDiscount: number;
        };
        series: {
            date: string;
            revenue: number;
            orders: number;
        }[];
        rows: Sale[];
    }>;
    exportSales(from: string | undefined, to: string | undefined, res: Response): Promise<void>;
    purchases(from?: string, to?: string): Promise<{
        summary: {
            orderCount: number;
            totalAmount: number;
            totalPaid: number;
            totalPayable: number;
        };
        rows: Purchase[];
    }>;
    inventory(): Promise<{
        summary: {
            skuCount: number;
            totalUnits: number;
            totalCostValue: number;
            totalRetailValue: number;
            lowStockCount: number;
            valuationMethod: string;
        };
        rows: {
            id: string;
            sku: string;
            productName: string;
            category: string;
            size: string;
            colour: string;
            location: string;
            quantityOnHand: number;
            reorderLevel: number;
            costPrice: string;
            sellingPrice: string;
            costValue: number;
        }[];
    }>;
    financial(from?: string, to?: string): Promise<{
        summary: {
            revenue: number;
            collected: number;
            receivables: number;
            purchases: number;
            payables: number;
            expenses: number;
            estimatedCogs: number;
            grossProfitEstimate: number;
            netProfitEstimate: number;
            note: string;
        };
        expenses: Expense[];
    }>;
    products(): Promise<{
        productName: string;
        sku: string;
        unitsSold: number;
        revenue: number;
        cost: number;
        grossMargin: number;
    }[]>;
}
export declare class ReportsModule {
}
