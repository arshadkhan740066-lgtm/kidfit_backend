import { PaymentStatus, ReturnDisposition, SaleStatus } from '../../common/enums';
import { Customer } from './party.entity';
import { ProductVariant } from './product.entity';
import { Location } from './inventory.entity';
import { User } from './auth.entity';
export declare class Sale {
    id: string;
    invoiceNumber: string;
    customer: Customer | null;
    customerId: string | null;
    customerNameSnapshot: string;
    location: Location;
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
    createdBy: User | null;
    createdById: string | null;
    items: SaleItem[];
    createdAt: Date;
    updatedAt: Date;
}
export declare class SaleItem {
    id: string;
    sale: Sale;
    saleId: string;
    variant: ProductVariant;
    variantId: string;
    productNameSnapshot: string;
    skuSnapshot: string;
    quantity: number;
    unitPrice: string;
    unitCostSnapshot: string;
    discountAmount: string;
    taxRate: string;
    lineTotal: string;
}
export declare class ReturnRecord {
    id: string;
    returnNumber: string;
    sale: Sale;
    saleId: string;
    reason: string;
    disposition: ReturnDisposition;
    refundAmount: string;
    exchangeDifference: string;
    inspected: boolean;
    notes: string | null;
    createdBy: User | null;
    createdById: string | null;
    items: ReturnItem[];
    createdAt: Date;
}
export declare class ReturnItem {
    id: string;
    returnRecord: ReturnRecord;
    returnId: string;
    saleItem: SaleItem;
    saleItemId: string;
    variant: ProductVariant;
    variantId: string;
    exchangeVariant: ProductVariant | null;
    exchangeVariantId: string | null;
    quantity: number;
    condition: string;
    restocked: boolean;
    refundAmount: string;
}
