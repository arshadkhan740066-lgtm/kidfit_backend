import {
  Controller,
  Get,
  Injectable,
  Module,
  Query,
  Res,
} from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Response } from 'express';
import { Repository } from 'typeorm';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  Expense,
  Purchase,
  Sale,
  SaleItem,
  StockBalance,
} from '../../database/entities';
import { SaleStatus } from '../../common/enums';
import { buildCsv, roundMoney } from '../../common/helpers';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Sale) private readonly saleRepo: Repository<Sale>,
    @InjectRepository(SaleItem) private readonly saleItemRepo: Repository<SaleItem>,
    @InjectRepository(Purchase)
    private readonly purchaseRepo: Repository<Purchase>,
    @InjectRepository(StockBalance)
    private readonly balRepo: Repository<StockBalance>,
    @InjectRepository(Expense) private readonly expRepo: Repository<Expense>,
  ) {}

  async salesReport(from?: string, to?: string) {
    const qb = this.saleRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.customer', 'c')
      .where('s.status != :cancelled', { cancelled: SaleStatus.CANCELLED });
    if (from) qb.andWhere('s.saleDate >= :from', { from });
    if (to) qb.andWhere('s.saleDate <= :to', { to });
    const rows = await qb.orderBy('s.saleDate', 'DESC').getMany();

    const totalRevenue = roundMoney(
      rows.reduce((s, r) => s + parseFloat(r.totalAmount), 0),
    );
    const totalCollected = roundMoney(
      rows.reduce((s, r) => s + parseFloat(r.paidAmount), 0),
    );
    const totalTax = roundMoney(
      rows.reduce((s, r) => s + parseFloat(r.taxAmount), 0),
    );
    const totalDiscount = roundMoney(
      rows.reduce((s, r) => s + parseFloat(r.discountAmount), 0),
    );

    const byDate = new Map<string, { date: string; revenue: number; orders: number }>();
    for (const r of rows) {
      const cur = byDate.get(r.saleDate) ?? {
        date: r.saleDate,
        revenue: 0,
        orders: 0,
      };
      cur.revenue = roundMoney(cur.revenue + parseFloat(r.totalAmount));
      cur.orders += 1;
      byDate.set(r.saleDate, cur);
    }

    return {
      summary: {
        orderCount: rows.length,
        totalRevenue,
        totalCollected,
        totalDue: roundMoney(totalRevenue - totalCollected),
        totalTax,
        totalDiscount,
      },
      series: Array.from(byDate.values()).sort((a, b) =>
        a.date.localeCompare(b.date),
      ),
      rows,
    };
  }

  async purchaseReport(from?: string, to?: string) {
    const qb = this.purchaseRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.supplier', 'sup');
    if (from) qb.andWhere('p.orderDate >= :from', { from });
    if (to) qb.andWhere('p.orderDate <= :to', { to });
    const rows = await qb.orderBy('p.orderDate', 'DESC').getMany();
    const totalAmount = roundMoney(
      rows.reduce((s, r) => s + parseFloat(r.totalAmount), 0),
    );
    const totalPaid = roundMoney(
      rows.reduce((s, r) => s + parseFloat(r.paidAmount), 0),
    );
    return {
      summary: {
        orderCount: rows.length,
        totalAmount,
        totalPaid,
        totalPayable: roundMoney(totalAmount - totalPaid),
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
    const totalCostValue = roundMoney(
      rows.reduce(
        (s, r) => s + r.quantityOnHand * parseFloat(r.variant.costPrice),
        0,
      ),
    );
    const totalRetailValue = roundMoney(
      rows.reduce(
        (s, r) => s + r.quantityOnHand * parseFloat(r.variant.sellingPrice),
        0,
      ),
    );
    const lowStock = rows.filter(
      (r) => r.quantityOnHand <= r.variant.reorderLevel,
    );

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
        costValue: roundMoney(
          r.quantityOnHand * parseFloat(r.variant.costPrice),
        ),
      })),
    };
  }

  async financialReport(from?: string, to?: string) {
    const [salesRes, expRows, purchaseRes] = await Promise.all([
      this.salesReport(from, to),
      this.expRepo.find({ relations: ['category'] }),
      this.purchaseReport(from, to),
    ]);

    const filteredExpenses = expRows.filter((e) => {
      if (from && e.expenseDate < from) return false;
      if (to && e.expenseDate > to) return false;
      return true;
    });
    const totalExpenses = roundMoney(
      filteredExpenses.reduce((s, e) => s + parseFloat(e.amount), 0),
    );

    const items = await this.saleItemRepo.find({ relations: ['sale'] });
    const filteredItems = items.filter((i) => {
      if (i.sale.status === SaleStatus.CANCELLED) return false;
      if (from && i.sale.saleDate < from) return false;
      if (to && i.sale.saleDate > to) return false;
      return true;
    });
    const estimatedCogs = roundMoney(
      filteredItems.reduce(
        (s, i) => s + i.quantity * parseFloat(i.unitCostSnapshot),
        0,
      ),
    );
    const grossProfitEstimate = roundMoney(
      salesRes.summary.totalRevenue - salesRes.summary.totalTax - estimatedCogs,
    );
    const netProfitEstimate = roundMoney(grossProfitEstimate - totalExpenses);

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
    const map = new Map<
      string,
      {
        productName: string;
        sku: string;
        unitsSold: number;
        revenue: number;
        cost: number;
        grossMargin: number;
      }
    >();
    for (const i of items) {
      if (i.sale.status === SaleStatus.CANCELLED) continue;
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
      cur.revenue = roundMoney(cur.revenue + parseFloat(i.lineTotal));
      cur.cost = roundMoney(
        cur.cost + i.quantity * parseFloat(i.unitCostSnapshot),
      );
      cur.grossMargin = roundMoney(cur.revenue - cur.cost);
      map.set(key, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }

  async exportSalesCsv(from?: string, to?: string) {
    const data = await this.salesReport(from, to);
    return buildCsv(
      ['Invoice', 'Date', 'Customer', 'Status', 'Payment', 'Total', 'Paid'],
      data.rows.map((r) => [
        r.invoiceNumber,
        r.saleDate,
        r.customerNameSnapshot,
        r.status,
        r.paymentStatus,
        r.totalAmount,
        r.paidAmount,
      ]),
    );
  }
}

@ApiTags('Reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(private readonly service: ReportsService) {}

  @Get('sales')
  @RequirePermissions('reports:read')
  sales(@Query('from') from?: string, @Query('to') to?: string) {
    return this.service.salesReport(from, to);
  }

  @Get('sales/export')
  @RequirePermissions('reports:read')
  async exportSales(
    @Query('from') from: string | undefined,
    @Query('to') to: string | undefined,
    @Res() res: Response,
  ) {
    const csv = await this.service.exportSalesCsv(from, to);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="kidfit-sales-report.csv"',
    );
    res.send(csv);
  }

  @Get('purchases')
  @RequirePermissions('reports:read')
  purchases(@Query('from') from?: string, @Query('to') to?: string) {
    return this.service.purchaseReport(from, to);
  }

  @Get('inventory')
  @RequirePermissions('reports:read')
  inventory() {
    return this.service.inventoryReport();
  }

  @Get('financial')
  @RequirePermissions('reports:read')
  financial(@Query('from') from?: string, @Query('to') to?: string) {
    return this.service.financialReport(from, to);
  }

  @Get('products')
  @RequirePermissions('reports:read')
  products() {
    return this.service.productPerformance();
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([Sale, SaleItem, Purchase, StockBalance, Expense]),
  ],
  providers: [ReportsService],
  controllers: [ReportsController],
})
export class ReportsModule {}
