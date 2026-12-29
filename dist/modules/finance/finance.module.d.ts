import { DataSource, Repository } from 'typeorm';
import { Account, AccountTransaction, Expense, ExpenseCategory, Payment, Purchase, Sale } from '../../database/entities';
import { AccountType, PaymentStatus, SaleStatus } from '../../common/enums';
import { PaginationQueryDto } from '../../common/helpers';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.module';
export declare class CreateAccountDto {
    name: string;
    type: AccountType;
    accountNumber?: string;
    bankName?: string;
    balance?: number;
}
export declare class CreateExpenseCategoryDto {
    name: string;
    description?: string;
}
export declare class CreateExpenseDto {
    categoryId: string;
    accountId: string;
    amount: number;
    expenseDate?: string;
    payee?: string;
    reference?: string;
    notes?: string;
}
export declare class FinanceService {
    private readonly accRepo;
    private readonly expCatRepo;
    private readonly expRepo;
    private readonly payRepo;
    private readonly txRepo;
    private readonly saleRepo;
    private readonly purchaseRepo;
    private readonly dataSource;
    private readonly audit;
    constructor(accRepo: Repository<Account>, expCatRepo: Repository<ExpenseCategory>, expRepo: Repository<Expense>, payRepo: Repository<Payment>, txRepo: Repository<AccountTransaction>, saleRepo: Repository<Sale>, purchaseRepo: Repository<Purchase>, dataSource: DataSource, audit: AuditService);
    listAccounts(): Promise<Account[]>;
    createAccount(dto: CreateAccountDto, actor: AuthUser): Promise<Account>;
    listExpenseCategories(): Promise<ExpenseCategory[]>;
    createExpenseCategory(dto: CreateExpenseCategoryDto): Promise<ExpenseCategory>;
    listExpenses(query: PaginationQueryDto): Promise<{
        items: Expense[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    createExpense(dto: CreateExpenseDto, actor: AuthUser): Promise<Expense>;
    listPayments(query: PaginationQueryDto): Promise<{
        items: Payment[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    listTransactions(query: PaginationQueryDto & {
        accountId?: string;
    }): Promise<{
        items: AccountTransaction[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getOverview(): Promise<{
        totalIncome: number;
        totalExpenses: number;
        totalBalance: number;
        totalReceivables: number;
        totalPayables: number;
        accounts: Account[];
        monthlySeries: {
            month: string;
            income: number;
            expense: number;
        }[];
    }>;
    getReceivables(): Promise<{
        balanceDue: number;
        id: string;
        invoiceNumber: string;
        customer: import("../../database/entities").Customer | null;
        customerId: string | null;
        customerNameSnapshot: string;
        location: import("../../database/entities").Location;
        locationId: string;
        saleDate: string;
        status: SaleStatus;
        paymentStatus: PaymentStatus;
        stockDeducted: boolean;
        subtotal: string;
        discountAmount: string;
        taxAmount: string;
        shippingAmount: string;
        roundingAmount: string;
        totalAmount: string;
        paidAmount: string;
        notes: string | null;
        confirmIdempotencyKey: string | null;
        createdBy: import("../../database/entities").User | null;
        createdById: string | null;
        items: import("../../database/entities").SaleItem[];
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    getPayables(): Promise<{
        balanceDue: number;
        id: string;
        poNumber: string;
        supplier: import("../../database/entities").Supplier;
        supplierId: string;
        location: import("../../database/entities").Location;
        locationId: string;
        orderDate: string;
        expectedDate: string | null;
        dueDate: string | null;
        status: import("../../common/enums").PurchaseStatus;
        paymentStatus: PaymentStatus;
        subtotal: string;
        discountAmount: string;
        taxAmount: string;
        totalAmount: string;
        paidAmount: string;
        supplierInvoiceRef: string | null;
        notes: string | null;
        createdBy: import("../../database/entities").User | null;
        createdById: string | null;
        items: import("../../database/entities").PurchaseItem[];
        receipts: import("../../database/entities").GoodsReceipt[];
        createdAt: Date;
        updatedAt: Date;
    }[]>;
}
export declare class FinanceController {
    private readonly service;
    constructor(service: FinanceService);
    overview(): Promise<{
        totalIncome: number;
        totalExpenses: number;
        totalBalance: number;
        totalReceivables: number;
        totalPayables: number;
        accounts: Account[];
        monthlySeries: {
            month: string;
            income: number;
            expense: number;
        }[];
    }>;
    receivables(): Promise<{
        balanceDue: number;
        id: string;
        invoiceNumber: string;
        customer: import("../../database/entities").Customer | null;
        customerId: string | null;
        customerNameSnapshot: string;
        location: import("../../database/entities").Location;
        locationId: string;
        saleDate: string;
        status: SaleStatus;
        paymentStatus: PaymentStatus;
        stockDeducted: boolean;
        subtotal: string;
        discountAmount: string;
        taxAmount: string;
        shippingAmount: string;
        roundingAmount: string;
        totalAmount: string;
        paidAmount: string;
        notes: string | null;
        confirmIdempotencyKey: string | null;
        createdBy: import("../../database/entities").User | null;
        createdById: string | null;
        items: import("../../database/entities").SaleItem[];
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    payables(): Promise<{
        balanceDue: number;
        id: string;
        poNumber: string;
        supplier: import("../../database/entities").Supplier;
        supplierId: string;
        location: import("../../database/entities").Location;
        locationId: string;
        orderDate: string;
        expectedDate: string | null;
        dueDate: string | null;
        status: import("../../common/enums").PurchaseStatus;
        paymentStatus: PaymentStatus;
        subtotal: string;
        discountAmount: string;
        taxAmount: string;
        totalAmount: string;
        paidAmount: string;
        supplierInvoiceRef: string | null;
        notes: string | null;
        createdBy: import("../../database/entities").User | null;
        createdById: string | null;
        items: import("../../database/entities").PurchaseItem[];
        receipts: import("../../database/entities").GoodsReceipt[];
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    listAccounts(): Promise<Account[]>;
    createAccount(dto: CreateAccountDto, actor: AuthUser): Promise<Account>;
    listCategories(): Promise<ExpenseCategory[]>;
    createCategory(dto: CreateExpenseCategoryDto): Promise<ExpenseCategory>;
    listExpenses(query: PaginationQueryDto): Promise<{
        items: Expense[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    createExpense(dto: CreateExpenseDto, actor: AuthUser): Promise<Expense>;
    listPayments(query: PaginationQueryDto): Promise<{
        items: Payment[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    listTransactions(query: PaginationQueryDto & {
        accountId?: string;
    }): Promise<{
        items: AccountTransaction[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
}
export declare class FinanceModule {
}
