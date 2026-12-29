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
exports.ReportsModule = exports.ReportsController = exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const swagger_1 = require("@nestjs/swagger");
const entities_1 = require("../../database/entities");
const enums_1 = require("../../common/enums");
const helpers_1 = require("../../common/helpers");
const permissions_decorator_1 = require("../../common/decorators/permissions.decorator");
let ReportsService = class ReportsService {
    saleRepo;
    saleItemRepo;
    purchaseRepo;
    balRepo;
    expRepo;
    constructor(saleRepo, saleItemRepo, purchaseRepo, balRepo, expRepo) {
        this.saleRepo = saleRepo;
        this.saleItemRepo = saleItemRepo;
        this.purchaseRepo = purchaseRepo;
        this.balRepo = balRepo;
        this.expRepo = expRepo;
    }
    async salesReport(from, to) {
        const qb = this.saleRepo
            .createQueryBuilder('s')
            .leftJoinAndSelect('s.customer', 'c')
            .where('s.status != :cancelled', { cancelled: enums_1.SaleStatus.CANCELLED });
        if (from)
            qb.andWhere('s.saleDate >= :from', { from });
        if (to)
            qb.andWhere('s.saleDate <= :to', { to });
        const rows = await qb.orderBy('s.saleDate', 'DESC').getMany();
        const totalRevenue = (0, helpers_1.roundMoney)(rows.reduce((s, r) => s + parseFloat(r.totalAmount), 0));
        const totalCollected = (0, helpers_1.roundMoney)(rows.reduce((s, r) => s + parseFloat(r.paidAmount), 0));
        const totalTax = (0, helpers_1.roundMoney)(rows.reduce((s, r) => s + parseFloat(r.taxAmount), 0));
        const totalDiscount = (0, helpers_1.roundMoney)(rows.reduce((s, r) => s + parseFloat(r.discountAmount), 0));
        const byDate = new Map();
        for (const r of rows) {
            const cur = byDate.get(r.saleDate) ?? {
                date: r.saleDate,
                revenue: 0,
                orders: 0,
            };
            cur.revenue = (0, helpers_1.roundMoney)(cur.revenue + parseFloat(r.totalAmount));
            cur.orders += 1;
            byDate.set(r.saleDate, cur);
        }
        return {
            summary: {
                orderCount: rows.length,
                totalRevenue,
                totalCollected,
                totalDue: (0, helpers_1.roundMoney)(totalRevenue - totalCollected),
                totalTax,
                totalDiscount,
            },
            series: Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date)),
            rows,
        };
    }
    async purchaseReport(from, to) {
        const qb = this.purchaseRepo
            .createQueryBuilder('p')
            .leftJoinAndSelect('p.supplier', 'sup');
        if (from)
            qb.andWhere('p.orderDate >= :from', { from });
        if (to)
            qb.andWhere('p.orderDate <= :to', { to });
        const rows = await qb.orderBy('p.orderDate', 'DESC').getMany();
        const totalAmount = (0, helpers_1.roundMoney)(rows.reduce((s, r) => s + parseFloat(r.totalAmount), 0));
        const totalPaid = (0, helpers_1.roundMoney)(rows.reduce((s, r) => s + parseFloat(r.paidAmount), 0));
        return {
            summary: {
                orderCount: rows.length,
                totalAmount,
                totalPaid,
                totalPayable: (0, helpers_1.roundMoney)(totalAmount - totalPaid),
            },
            rows,
        };
    }
    async inventoryReport() {
        const rows = await this.balRepo.find({
            relations: ['variant', 'variant.product', 'variant.product.category', 'location'],
            order: { quantityOnHand: 'ASC' },
        });
        const totalUnits = rows.reduce((s, r) => s + r.quantityOnHand, 0);
        const totalCostValue = (0, helpers_1.roundMoney)(rows.reduce((s, r) => s + r.quantityOnHand * parseFloat(r.variant.costPrice), 0));
        const totalRetailValue = (0, helpers_1.roundMoney)(rows.reduce((s, r) => s + r.quantityOnHand * parseFloat(r.variant.sellingPrice), 0));
        const lowStock = rows.filter((r) => r.quantityOnHand <= r.variant.reorderLevel);
        return {
            summary: {
                skuCount: rows.length,
                totalUnits,
                totalCostValue,
                totalRetailValue,
                lowStockCount: lowStock.length,
                valuationMethod: 'WEIGHTED_AVERAGE / COST_SNAPSHOT',
            },
            rows: rows.map((r) => ({
                id: r.id,
                sku: r.variant.sku,
                productName: r.variant.product?.name,
                category: r.variant.product?.category?.name ?? '-',
                size: r.variant.size,
                colour: r.variant.colour,
                location: r.location?.name,
                quantityOnHand: r.quantityOnHand,
                reorderLevel: r.variant.reorderLevel,
                costPrice: r.variant.costPrice,
                sellingPrice: r.variant.sellingPrice,
                costValue: (0, helpers_1.roundMoney)(r.quantityOnHand * parseFloat(r.variant.costPrice)),
            })),
        };
    }
    async financialReport(from, to) {
        const [salesRes, expRows, purchaseRes] = await Promise.all([
            this.salesReport(from, to),
            this.expRepo.find({ relations: ['category'] }),
            this.purchaseReport(from, to),
        ]);
        const filteredExpenses = expRows.filter((e) => {
            if (from && e.expenseDate < from)
                return false;
            if (to && e.expenseDate > to)
                return false;
            return true;
        });
        const totalExpenses = (0, helpers_1.roundMoney)(filteredExpenses.reduce((s, e) => s + parseFloat(e.amount), 0));
        const items = await this.saleItemRepo.find({ relations: ['sale'] });
        const filteredItems = items.filter((i) => {
            if (i.sale.status === enums_1.SaleStatus.CANCELLED)
                return false;
            if (from && i.sale.saleDate < from)
                return false;
            if (to && i.sale.saleDate > to)
                return false;
            return true;
        });
        const estimatedCogs = (0, helpers_1.roundMoney)(filteredItems.reduce((s, i) => s + i.quantity * parseFloat(i.unitCostSnapshot), 0));
        const grossProfitEstimate = (0, helpers_1.roundMoney)(salesRes.summary.totalRevenue - salesRes.summary.totalTax - estimatedCogs);
        const netProfitEstimate = (0, helpers_1.roundMoney)(grossProfitEstimate - totalExpenses);
        return {
            summary: {
                revenue: salesRes.summary.totalRevenue,
                collected: salesRes.summary.totalCollected,
                receivables: salesRes.summary.totalDue,
                purchases: purchaseRes.summary.totalAmount,
                payables: purchaseRes.summary.totalPayable,
                expenses: totalExpenses,
                estimatedCogs,
                grossProfitEstimate,
                netProfitEstimate,
                note: 'Estimated profit based on historical unitCostSnapshot minus expenses (not full double-entry accounting).',
            },
            expenses: filteredExpenses,
        };
    }
    async productPerformance() {
        const items = await this.saleItemRepo.find({
            relations: ['sale', 'variant', 'variant.product'],
        });
        const map = new Map();
        for (const i of items) {
            if (i.sale.status === enums_1.SaleStatus.CANCELLED)
                continue;
            const key = i.skuSnapshot;
            const cur = map.get(key) ?? {
                productName: i.productNameSnapshot,
                sku: i.skuSnapshot,
                unitsSold: 0,
                revenue: 0,
                cost: 0,
                grossMargin: 0,
            };
            cur.unitsSold += i.quantity;
            cur.revenue = (0, helpers_1.roundMoney)(cur.revenue + parseFloat(i.lineTotal));
            cur.cost = (0, helpers_1.roundMoney)(cur.cost + i.quantity * parseFloat(i.unitCostSnapshot));
            cur.grossMargin = (0, helpers_1.roundMoney)(cur.revenue - cur.cost);
            map.set(key, cur);
        }
        return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
    }
    async exportSalesCsv(from, to) {
        const data = await this.salesReport(from, to);
        return (0, helpers_1.buildCsv)(['Invoice', 'Date', 'Customer', 'Status', 'Payment', 'Total', 'Paid'], data.rows.map((r) => [
            r.invoiceNumber,
            r.saleDate,
            r.customerNameSnapshot,
            r.status,
            r.paymentStatus,
            r.totalAmount,
            r.paidAmount,
        ]));
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Sale)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.SaleItem)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.Purchase)),
    __param(3, (0, typeorm_1.InjectRepository)(entities_1.StockBalance)),
    __param(4, (0, typeorm_1.InjectRepository)(entities_1.Expense)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ReportsService);
let ReportsController = class ReportsController {
    service;
    constructor(service) {
        this.service = service;
    }
    sales(from, to) {
        return this.service.salesReport(from, to);
    }
    async exportSales(from, to, res) {
        const csv = await this.service.exportSalesCsv(from, to);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="kidfit-sales-report.csv"');
        res.send(csv);
    }
    purchases(from, to) {
        return this.service.purchaseReport(from, to);
    }
    inventory() {
        return this.service.inventoryReport();
    }
    financial(from, to) {
        return this.service.financialReport(from, to);
    }
    products() {
        return this.service.productPerformance();
    }
};
exports.ReportsController = ReportsController;
__decorate([
    (0, common_1.Get)('sales'),
    (0, permissions_decorator_1.RequirePermissions)('reports:read'),
    __param(0, (0, common_1.Query)('from')),
    __param(1, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "sales", null);
__decorate([
    (0, common_1.Get)('sales/export'),
    (0, permissions_decorator_1.RequirePermissions)('reports:read'),
    __param(0, (0, common_1.Query)('from')),
    __param(1, (0, common_1.Query)('to')),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "exportSales", null);
__decorate([
    (0, common_1.Get)('purchases'),
    (0, permissions_decorator_1.RequirePermissions)('reports:read'),
    __param(0, (0, common_1.Query)('from')),
    __param(1, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "purchases", null);
__decorate([
    (0, common_1.Get)('inventory'),
    (0, permissions_decorator_1.RequirePermissions)('reports:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "inventory", null);
__decorate([
    (0, common_1.Get)('financial'),
    (0, permissions_decorator_1.RequirePermissions)('reports:read'),
    __param(0, (0, common_1.Query)('from')),
    __param(1, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "financial", null);
__decorate([
    (0, common_1.Get)('products'),
    (0, permissions_decorator_1.RequirePermissions)('reports:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "products", null);
exports.ReportsController = ReportsController = __decorate([
    (0, swagger_1.ApiTags)('Reports'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('reports'),
    __metadata("design:paramtypes", [ReportsService])
], ReportsController);
let ReportsModule = class ReportsModule {
};
exports.ReportsModule = ReportsModule;
exports.ReportsModule = ReportsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([entities_1.Sale, entities_1.SaleItem, entities_1.Purchase, entities_1.StockBalance, entities_1.Expense]),
        ],
        providers: [ReportsService],
        controllers: [ReportsController],
    })
], ReportsModule);
//# sourceMappingURL=reports.module.js.map