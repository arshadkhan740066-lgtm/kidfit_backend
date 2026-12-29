import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Permission, Role, User, Customer, Supplier, ProductVariant, Location, StockBalance, StockMovement, Purchase, PurchaseItem, GoodsReceipt, ReceiptItem, Sale, SaleItem, ReturnRecord, ReturnItem, Account, Payment, ExpenseCategory, Expense, AccountTransaction, Notification, AuditLog, BusinessSetting } from './entities';
export declare const ALL_ENTITIES: (typeof Permission | typeof Role | typeof User | typeof Customer | typeof Supplier | typeof ProductVariant | typeof Location | typeof StockBalance | typeof StockMovement | typeof Purchase | typeof PurchaseItem | typeof GoodsReceipt | typeof ReceiptItem | typeof Sale | typeof SaleItem | typeof ReturnRecord | typeof ReturnItem | typeof Account | typeof Payment | typeof ExpenseCategory | typeof Expense | typeof AccountTransaction | typeof Notification | typeof AuditLog | typeof BusinessSetting)[];
export declare const AppDataSource: DataSource;
