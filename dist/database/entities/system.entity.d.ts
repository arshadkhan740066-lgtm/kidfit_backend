import { User } from './auth.entity';
export declare class Notification {
    id: string;
    title: string;
    message: string;
    type: string;
    isRead: boolean;
    link: string | null;
    createdAt: Date;
}
export declare class AuditLog {
    id: string;
    actor: User | null;
    actorId: string | null;
    actorName: string | null;
    action: string;
    entity: string;
    entityId: string | null;
    metadata: Record<string, unknown> | null;
    createdAt: Date;
}
export declare class BusinessSetting {
    id: string;
    key: string;
    businessName: string;
    tagline: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    gstin: string | null;
    currency: string;
    timezone: string;
    dateFormat: string;
    invoicePrefix: string;
    purchasePrefix: string;
    defaultTaxRate: string;
    stockValuationMethod: string;
    lowStockAlertsEnabled: boolean;
    logoUrl: string | null;
    updatedAt: Date;
}
