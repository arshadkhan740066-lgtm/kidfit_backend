import { Controller, Get, Injectable, Module, Query } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  AuditLog,
  Customer,
  Expense,
  Notification,
  Product,
  Sale,
  SaleItem,
  StockBalance,
} from '../../database/entities';
import { SaleStatus } from '../../common/enums';
import { roundMoney } from '../../common/helpers';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Customer) private readonly custRepo: Repository<Customer>,
    @InjectRepository(Product) private readonly prodRepo: Repository<Product>,
    @InjectRepository(Sale) private readonly saleRepo: Repository<Sale>,
    @InjectRepository(SaleItem) private readonly saleItemRepo: Repository<SaleItem>,
    @InjectRepository(StockBalance)
    private readonly balRepo: Repository<StockBalance>,
    @InjectRepository(Expense) private readonly expRepo: Repository<Expense>,
    @InjectRepository(Notification)
    private readonly notifRepo: Repository<Notification>,
    @InjectRepository(AuditLog) private readonly auditRepo: Repository<AuditLog>,
  ) {}

  async getSummary(range = 'month') {
    const now = new Date();
    const start = new Date(now);
    if (range === 'today') {
      start.setHours(0, 0, 0, 0);
    } else if (range === 'week') {
      start.setDate(now.getDate() - 7);
    } else if (range === 'quarter') {
      start.setMonth(now.getMonth() - 3);
    } else if (range === 'year') {
      start.setFullYear(now.getFullYear() - 1);
    } else {
      start.setDate(now.getDate() - 30);
    }

    const [totalCustomers, totalProducts, allSales, allBalances, allExpenses] =
      await Promise.all([
        this.custRepo.count(),
        this.prodRepo.count(),
        this.saleRepo.find({ order: { saleDate: 'ASC' } }),
        this.balRepo.find({ relations: ['variant', 'variant.product'] }),
        this.expRepo.find(),
      ]);

    const activeSales = allSales.filter((s) => s.status !== SaleStatus.CANCELLED);
    const periodSales = activeSales.filter(
      (s) => new Date(s.saleDate) >= start || new Date(s.createdAt) >= start,
    );

    const totalSalesRevenue = roundMoney(
      activeSales.reduce((s, o) => s + parseFloat(o.totalAmount), 0),
    );
    const periodRevenue = roundMoney(
      periodSales.reduce((s, o) => s + parseFloat(o.totalAmount), 0),
    );
    const pendingOrders = activeSales.filter(
      (s) =>
        s.status === SaleStatus.DRAFT ||
        s.status === SaleStatus.CONFIRMED ||
        s.status === SaleStatus.PROCESSING,
    ).length;

    const totalExpenses = roundMoney(
      allExpenses.reduce((s, e) => s + parseFloat(e.amount), 0),
    );

    let totalStockUnits = 0;
    const lowStockItems: {
      variantId: string;
      sku: string;
      productName: string;
      size: string;
      colour: string;
      quantityOnHand: number;
      reorderLevel: number;
    }[] = [];
    let outOfStockCount = 0;

    for (const b of allBalances) {
      totalStockUnits += b.quantityOnHand;
      if (b.quantityOnHand <= 0) outOfStockCount++;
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

    // Build chart series grouped by date
    const chartMap = new Map<string, { label: string; sales: number; orders: number }>();
    for (const s of activeSales) {
      const label = s.saleDate;
      const cur = chartMap.get(label) ?? { label, sales: 0, orders: 0 };
      cur.sales = roundMoney(cur.sales + parseFloat(s.totalAmount));
      cur.orders += 1;
      chartMap.set(label, cur);
    }
    const salesSeries = Array.from(chartMap.values()).slice(-14);

    // Top products from SaleItem
    const saleItems = await this.saleItemRepo.find({
      relations: ['variant', 'variant.product'],
    });
    const prodAgg = new Map<
      string,
      { name: string; sku: string; qty: number; revenue: number }
    >();
    for (const si of saleItems) {
      const key = si.variant?.productId ?? si.productNameSnapshot;
      const cur = prodAgg.get(key) ?? {
        name: si.productNameSnapshot,
        sku: si.skuSnapshot,
        qty: 0,
        revenue: 0,
      };
      cur.qty += si.quantity;
      cur.revenue = roundMoney(cur.revenue + parseFloat(si.lineTotal));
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
}

@ApiTags('Dashboard')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly service: DashboardService) {}

  @Get()
  @RequirePermissions('dashboard:view')
  summary(@Query('range') range?: string) {
    return this.service.getSummary(range);
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Customer,
      Product,
      Sale,
      SaleItem,
      StockBalance,
      Expense,
      Notification,
      AuditLog,
    ]),
  ],
  providers: [DashboardService],
  controllers: [DashboardController],
})
export class DashboardModule {}
