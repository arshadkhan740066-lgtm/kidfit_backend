"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionType = exports.AccountType = exports.ReturnDisposition = exports.StockMovementType = exports.SaleStatus = exports.PaymentDirection = exports.PaymentMethod = exports.PaymentStatus = exports.PurchaseStatus = exports.EntityStatus = exports.RoleName = void 0;
var RoleName;
(function (RoleName) {
    RoleName["OWNER"] = "OWNER";
    RoleName["MANAGER"] = "MANAGER";
    RoleName["SALES_STAFF"] = "SALES_STAFF";
    RoleName["INVENTORY_STAFF"] = "INVENTORY_STAFF";
    RoleName["ACCOUNTANT"] = "ACCOUNTANT";
    RoleName["READ_ONLY"] = "READ_ONLY";
})(RoleName || (exports.RoleName = RoleName = {}));
var EntityStatus;
(function (EntityStatus) {
    EntityStatus["ACTIVE"] = "ACTIVE";
    EntityStatus["INACTIVE"] = "INACTIVE";
})(EntityStatus || (exports.EntityStatus = EntityStatus = {}));
var PurchaseStatus;
(function (PurchaseStatus) {
    PurchaseStatus["DRAFT"] = "DRAFT";
    PurchaseStatus["ORDERED"] = "ORDERED";
    PurchaseStatus["PARTIALLY_RECEIVED"] = "PARTIALLY_RECEIVED";
    PurchaseStatus["RECEIVED"] = "RECEIVED";
    PurchaseStatus["CANCELLED"] = "CANCELLED";
})(PurchaseStatus || (exports.PurchaseStatus = PurchaseStatus = {}));
var PaymentStatus;
(function (PaymentStatus) {
    PaymentStatus["UNPAID"] = "UNPAID";
    PaymentStatus["PARTIAL"] = "PARTIAL";
    PaymentStatus["PAID"] = "PAID";
})(PaymentStatus || (exports.PaymentStatus = PaymentStatus = {}));
var PaymentMethod;
(function (PaymentMethod) {
    PaymentMethod["CASH"] = "CASH";
    PaymentMethod["UPI"] = "UPI";
    PaymentMethod["CARD"] = "CARD";
    PaymentMethod["BANK_TRANSFER"] = "BANK_TRANSFER";
    PaymentMethod["CHEQUE"] = "CHEQUE";
})(PaymentMethod || (exports.PaymentMethod = PaymentMethod = {}));
var PaymentDirection;
(function (PaymentDirection) {
    PaymentDirection["IN"] = "IN";
    PaymentDirection["OUT"] = "OUT";
})(PaymentDirection || (exports.PaymentDirection = PaymentDirection = {}));
var SaleStatus;
(function (SaleStatus) {
    SaleStatus["DRAFT"] = "DRAFT";
    SaleStatus["CONFIRMED"] = "CONFIRMED";
    SaleStatus["PROCESSING"] = "PROCESSING";
    SaleStatus["READY"] = "READY";
    SaleStatus["SHIPPED"] = "SHIPPED";
    SaleStatus["DELIVERED"] = "DELIVERED";
    SaleStatus["CANCELLED"] = "CANCELLED";
    SaleStatus["RETURNED"] = "RETURNED";
})(SaleStatus || (exports.SaleStatus = SaleStatus = {}));
var StockMovementType;
(function (StockMovementType) {
    StockMovementType["PURCHASE_RECEIPT"] = "PURCHASE_RECEIPT";
    StockMovementType["SALE"] = "SALE";
    StockMovementType["CUSTOMER_RETURN"] = "CUSTOMER_RETURN";
    StockMovementType["SUPPLIER_RETURN"] = "SUPPLIER_RETURN";
    StockMovementType["ADJUSTMENT"] = "ADJUSTMENT";
    StockMovementType["DAMAGED"] = "DAMAGED";
    StockMovementType["TRANSFER_IN"] = "TRANSFER_IN";
    StockMovementType["TRANSFER_OUT"] = "TRANSFER_OUT";
})(StockMovementType || (exports.StockMovementType = StockMovementType = {}));
var ReturnDisposition;
(function (ReturnDisposition) {
    ReturnDisposition["RESTOCK"] = "RESTOCK";
    ReturnDisposition["DAMAGED"] = "DAMAGED";
    ReturnDisposition["EXCHANGE"] = "EXCHANGE";
    ReturnDisposition["REFUND_ONLY"] = "REFUND_ONLY";
})(ReturnDisposition || (exports.ReturnDisposition = ReturnDisposition = {}));
var AccountType;
(function (AccountType) {
    AccountType["CASH"] = "CASH";
    AccountType["BANK"] = "BANK";
    AccountType["WALLET"] = "WALLET";
})(AccountType || (exports.AccountType = AccountType = {}));
var TransactionType;
(function (TransactionType) {
    TransactionType["INCOME"] = "INCOME";
    TransactionType["EXPENSE"] = "EXPENSE";
    TransactionType["TRANSFER"] = "TRANSFER";
    TransactionType["REFUND"] = "REFUND";
})(TransactionType || (exports.TransactionType = TransactionType = {}));
//# sourceMappingURL=enums.js.map