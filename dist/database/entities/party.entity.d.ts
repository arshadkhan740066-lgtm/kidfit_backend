import { EntityStatus } from '../../common/enums';
export declare class Customer {
    id: string;
    code: string;
    name: string;
    phone: string | null;
    email: string | null;
    billingAddress: string | null;
    shippingAddress: string | null;
    dateOfBirth: string | null;
    childSizePreference: string | null;
    notes: string | null;
    status: EntityStatus;
    createdAt: Date;
    updatedAt: Date;
}
export declare class Supplier {
    id: string;
    code: string;
    businessName: string;
    contactPerson: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    taxId: string | null;
    paymentTerms: string | null;
    notes: string | null;
    status: EntityStatus;
    createdAt: Date;
    updatedAt: Date;
}
