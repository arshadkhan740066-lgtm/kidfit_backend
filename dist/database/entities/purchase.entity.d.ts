import { PaymentStatus, PurchaseStatus } from '../../common/enums';
import { Supplier } from './party.entity';
import { ProductVariant } from './product.entity';
import { Location } from './inventory.entity';
import { User } from './auth.entity';
export declare class Purchase {
    id: string;
    poNumber: string;
    supplier: Supplier;
    supplierId: string;
    location: Location;
    locationId: string;
    orderDate: string;
    expectedDate: string | null;
    dueDate: string | null;
    status: PurchaseStatus;
    paymentStatus: PaymentStatus;
    subtotal: string;
    discountAmount: string;
    taxAmount: string;
    totalAmount: string;
    paidAmount: string;
    supplierInvoiceRef: string | null;
    notes: string | null;
    createdBy: User | null;
    createdById: string | null;
    items: PurchaseItem[];
    receipts: GoodsReceipt[];
    createdAt: Date;
    updatedAt: Date;
}
export declare class PurchaseItem {
    id: string;
    purchase: Purchase;
    purchaseId: string;
    variant: ProductVariant;
    variantId: string;
    orderedQty: number;
    receivedQty: number;
    damagedQty: number;
    unitCost: string;
    discountAmount: string;
    taxRate: string;
    lineTotal: string;
}
export declare class GoodsReceipt {
    id: string;
    receiptNumber: string;
    purchase: Purchase;
    purchaseId: string;
    idempotencyKey: string | null;
    notes: string | null;
    receivedBy: User | null;
    receivedById: string | null;
    items: ReceiptItem[];
    receivedAt: Date;
}
export declare class ReceiptItem {
    id: string;
    receipt: GoodsReceipt;
    receiptId: string;
    purchaseItem: PurchaseItem;
    purchaseItemId: string;
    variant: ProductVariant;
    variantId: string;
    receivedQty: number;
    damagedQty: number;
    notes: string | null;
}
