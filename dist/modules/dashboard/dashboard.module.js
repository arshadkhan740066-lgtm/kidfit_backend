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
exports.DashboardModule = exports.DashboardController = exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const swagger_1 = require("@nestjs/swagger");
const entities_1 = require("../../database/entities");
const enums_1 = require("../../common/enums");
const helpers_1 = require("../../common/helpers");
const permissions_decorator_1 = require("../../common/decorators/permissions.decorator");
let DashboardService = class DashboardService {
    custRepo;
    prodRepo;
    saleRepo;
    saleItemRepo;
    balRepo;
    expRepo;
    notifRepo;
    auditRepo;
    constructor(custRepo, prodRepo, saleRepo, saleItemRepo, balRepo, expRepo, notifRepo, auditRepo) {
        this.custRepo = custRepo;
        this.prodRepo = prodRepo;
        this.saleRepo = saleRepo;
        this.saleItemRepo = saleItemRepo;
        this.balRepo = balRepo;
        this.expRepo = expRepo;
        this.notifRepo = notifRepo;
        this.auditRepo = auditRepo;
    }
    async getSummary(range = 'month') {
        const now = new Date();
        const start = new Date(now);
        if (range === 'today') {
            start.setHours(0, 0, 0, 0);
        }
        else if (range === 'week') {
            start.setDate(now.getDate() - 7);
        }
        else if (range === 'quarter') {
            start.setMonth(now.getMonth() - 3);
        }
        else if (range === 'year') {
            start.setFullYear(now.getFullYear() - 1);
        }
        else {
            start.setDate(now.getDate() - 30);
        }
        const [totalCustomers, totalProducts, allSales, allBalances, allExpenses] = await Promise.all([
            this.custRepo.count(),
            this.prodRepo.count(),
            this.saleRepo.find({ order: { saleDate: 'ASC' } }),
            this.balRepo.find({ relations: ['variant', 'variant.product'] }),
            this.expRepo.find(),
        ]);
        const activeSales = allSales.filter((s) => s.status !== enums_1.SaleStatus.CANCELLED);
        const periodSales = activeSales.filter((s) => new Date(s.saleDate) >= start || new Date(s.createdAt) >= start);
        const totalSalesRevenue = (0, helpers_1.roundMoney)(activeSales.reduce((s, o) => s + parseFloat(o.totalAmount), 0));
        const periodRevenue = (0, helpers_1.roundMoney)(periodSales.reduce((s, o) => s + parseFloat(o.totalAmount), 0));
        const pendingOrders = activeSales.filter((s) => s.status === enums_1.SaleStatus.DRAFT ||
            s.status === enums_1.SaleStatus.CONFIRMED ||
            s.status === enums_1.SaleStatus.PROCESSING).length;
        const totalExpenses = (0, helpers_1.roundMoney)(allExpenses.reduce((s, e) => s + parseFloat(e.amount), 0));
        let totalStockUnits = 0;
        const lowStockItems = [];
        let outOfStockCount = 0;
        for (const b of allBalances) {
            totalStockUnits += b.quantityOnHand;
            if (b.quantityOnHand <= 0)
                outOfStockCount++;
            if (b.quantityOnHand <= b.variant.reorderLevel) {
                lowStockItems.push({
                    variantId: b.variantId,
                    sku: b.variant.sku,
                    productName: b.variant.product?.name ?? b.variant.sku,
                    size: b.variant.size,
                    colour: b.variant.colour,
                    quantityOnHand: b.quantityOnHand,
                    reorderLevel: b.variant.reorderLevel,
                });
            }
        }
        const chartMap = new Map();
        for (const s of activeSales) {
            const label = s.saleDate;
            const cur = chartMap.get(label) ?? { label, sales: 0, orders: 0 };
            cur.sales = (0, helpers_1.roundMoney)(cur.sales + parseFloat(s.totalAmount));
            cur.orders += 1;
            chartMap.set(label, cur);
        }
        const salesSeries = Array.from(chartMap.values()).slice(-14);
        const saleItems = await this.saleItemRepo.find({
            relations: ['variant', 'variant.product'],
        });
        const prodAgg = new Map();
        for (const si of saleItems) {
            const key = si.variant?.productId ?? si.productNameSnapshot;
            const cur = prodAgg.get(key) ?? {
                name: si.productNameSnapshot,
                sku: si.skuSnapshot,
                qty: 0,
                revenue: 0,
            };
            cur.qty += si.quantity;
            cur.revenue = (0, helpers_1.roundMoney)(cur.revenue + parseFloat(si.lineTotal));
            prodAgg.set(key, cur);
        }
        const topProducts = Array.from(prodAgg.values())
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);
        const recentActivities = await this.auditRepo.find({
            order: { createdAt: 'DESC' },
            take: 8,
        });
        const unreadNotifications = await this.notifRepo.count({
            where: { isRead: false },
        });
        return {
            kpis: {
                totalCustomers,
                totalSalesRevenue,
                periodRevenue,
                totalProducts,
                totalOrders: activeSales.length,
                pendingOrders,
                lowStockCount: lowStockItems.length,
                outOfStockCount,
                totalStockUnits,
                totalExpenses,
                unreadNotifications,
            },
            salesSeries,
            topProducts,
            lowStockItems: lowStockItems
                .sort((a, b) => a.quantityOnHand - b.quantityOnHand)
                .slice(0, 6),
            recentActivities,
        };
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Customer)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Product)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.Sale)),
    __param(3, (0, typeorm_1.InjectRepository)(entities_1.SaleItem)),
    __param(4, (0, typeorm_1.InjectRepository)(entities_1.StockBalance)),
    __param(5, (0, typeorm_1.InjectRepository)(entities_1.Expense)),
    __param(6, (0, typeorm_1.InjectRepository)(entities_1.Notification)),
    __param(7, (0, typeorm_1.InjectRepository)(entities_1.AuditLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], DashboardService);
let DashboardController = class DashboardController {
    service;
    constructor(service) {
        this.service = service;
    }
    summary(range) {
        return this.service.getSummary(range);
    }
};
exports.DashboardController = DashboardController;
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.RequirePermissions)('dashboard:view'),
    __param(0, (0, common_1.Query)('range')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "summary", null);
exports.DashboardController = DashboardController = __decorate([
    (0, swagger_1.ApiTags)('Dashboard'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('dashboard'),
    __metadata("design:paramtypes", [DashboardService])
], DashboardController);
let DashboardModule = class DashboardModule {
};
exports.DashboardModule = DashboardModule;
exports.DashboardModule = DashboardModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                entities_1.Customer,
                entities_1.Product,
                entities_1.Sale,
                entities_1.SaleItem,
                entities_1.StockBalance,
                entities_1.Expense,
                entities_1.Notification,
                entities_1.AuditLog,
            ]),
        ],
        providers: [DashboardService],
        controllers: [DashboardController],
    })
], DashboardModule);
//# sourceMappingURL=dashboard.module.js.map