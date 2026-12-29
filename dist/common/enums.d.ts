export declare enum RoleName {
    OWNER = "OWNER",
    MANAGER = "MANAGER",
    SALES_STAFF = "SALES_STAFF",
    INVENTORY_STAFF = "INVENTORY_STAFF",
    ACCOUNTANT = "ACCOUNTANT",
    READ_ONLY = "READ_ONLY"
}
export declare enum EntityStatus {
    ACTIVE = "ACTIVE",
    INACTIVE = "INACTIVE"
}
export declare enum PurchaseStatus {
    DRAFT = "DRAFT",
    ORDERED = "ORDERED",
    PARTIALLY_RECEIVED = "PARTIALLY_RECEIVED",
    RECEIVED = "RECEIVED",
    CANCELLED = "CANCELLED"
}
export declare enum PaymentStatus {
    UNPAID = "UNPAID",
    PARTIAL = "PARTIAL",
    PAID = "PAID"
}
export declare enum PaymentMethod {
    CASH = "CASH",
    UPI = "UPI",
    CARD = "CARD",
    BANK_TRANSFER = "BANK_TRANSFER",
    CHEQUE = "CHEQUE"
}
export declare enum PaymentDirection {
    IN = "IN",
    OUT = "OUT"
}
export declare enum SaleStatus {
    DRAFT = "DRAFT",
    CONFIRMED = "CONFIRMED",
    PROCESSING = "PROCESSING",
    READY = "READY",
    SHIPPED = "SHIPPED",
    DELIVERED = "DELIVERED",
    CANCELLED = "CANCELLED",
    RETURNED = "RETURNED"
}
export declare enum StockMovementType {
    PURCHASE_RECEIPT = "PURCHASE_RECEIPT",
    SALE = "SALE",
    CUSTOMER_RETURN = "CUSTOMER_RETURN",
    SUPPLIER_RETURN = "SUPPLIER_RETURN",
    ADJUSTMENT = "ADJUSTMENT",
    DAMAGED = "DAMAGED",
    TRANSFER_IN = "TRANSFER_IN",
    TRANSFER_OUT = "TRANSFER_OUT"
}
export declare enum ReturnDisposition {
    RESTOCK = "RESTOCK",
    DAMAGED = "DAMAGED",
    EXCHANGE = "EXCHANGE",
    REFUND_ONLY = "REFUND_ONLY"
}
export declare enum AccountType {
    CASH = "CASH",
    BANK = "BANK",
    WALLET = "WALLET"
}
export declare enum TransactionType {
    INCOME = "INCOME",
    EXPENSE = "EXPENSE",
    TRANSFER = "TRANSFER",
    REFUND = "REFUND"
}
