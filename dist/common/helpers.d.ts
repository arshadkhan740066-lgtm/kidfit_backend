export declare const ALL_PERMISSIONS: readonly ["dashboard:view", "customers:read", "customers:write", "suppliers:read", "suppliers:write", "products:read", "products:write", "purchases:read", "purchases:write", "purchases:receive", "inventory:read", "inventory:adjust", "sales:read", "sales:write", "sales:confirm", "sales:cancel", "returns:read", "returns:write", "accounts:read", "accounts:write", "payments:read", "payments:write", "expenses:read", "expenses:write", "reports:read", "users:read", "users:write", "roles:manage", "settings:read", "settings:write", "audit:read", "notifications:read"];
export type PermissionKey = (typeof ALL_PERMISSIONS)[number];
export declare function roundMoney(value: number | string): number;
export declare function toMoneyString(value: number | string): string;
export declare function generateDocNumber(prefix: string, seq?: number): string;
export declare class PaginationQueryDto {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
}
export declare function csvEscape(value: unknown): string;
export declare function buildCsv(headers: string[], rows: unknown[][]): string;
