import { AccountType, EntityStatus, PaymentDirection, PaymentMethod, TransactionType } from '../../common/enums';
import { User } from './auth.entity';
export declare class Account {
    id: string;
    name: string;
    type: AccountType;
    accountNumber: string | null;
    bankName: string | null;
    balance: string;
    status: EntityStatus;
    createdAt: Date;
    updatedAt: Date;
}
export declare class Payment {
    id: string;
    paymentNumber: string;
    direction: PaymentDirection;
    sourceType: string;
    sourceId: string;
    account: Account;
    accountId: string;
    amount: string;
    method: PaymentMethod;
    paymentDate: string;
    reference: string | null;
    notes: string | null;
    idempotencyKey: string | null;
    createdBy: User | null;
    createdById: string | null;
    createdAt: Date;
}
export declare class ExpenseCategory {
    id: string;
    name: string;
    description: string | null;
    status: EntityStatus;
    createdAt: Date;
}
export declare class Expense {
    id: string;
    expenseNumber: string;
    category: ExpenseCategory;
    categoryId: string;
    account: Account;
    accountId: string;
    amount: string;
    expenseDate: string;
    payee: string | null;
    reference: string | null;
    attachmentUrl: string | null;
    notes: string | null;
    createdBy: User | null;
    createdById: string | null;
    createdAt: Date;
    updatedAt: Date;
}
export declare class AccountTransaction {
    id: string;
    account: Account;
    accountId: string;
    type: TransactionType;
    amount: string;
    balanceAfter: string;
    sourceType: string;
    sourceId: string | null;
    description: string | null;
    actor: User | null;
    actorId: string | null;
    createdAt: Date;
}
