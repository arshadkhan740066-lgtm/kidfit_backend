import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export const ALL_PERMISSIONS = [
  'dashboard:view',
  'customers:read',
  'customers:write',
  'suppliers:read',
  'suppliers:write',
  'products:read',
  'products:write',
  'purchases:read',
  'purchases:write',
  'purchases:receive',
  'inventory:read',
  'inventory:adjust',
  'sales:read',
  'sales:write',
  'sales:confirm',
  'sales:cancel',
  'returns:read',
  'returns:write',
  'accounts:read',
  'accounts:write',
  'payments:read',
  'payments:write',
  'expenses:read',
  'expenses:write',
  'reports:read',
  'users:read',
  'users:write',
  'roles:manage',
  'settings:read',
  'settings:write',
  'audit:read',
  'notifications:read',
] as const;

export type PermissionKey = (typeof ALL_PERMISSIONS)[number];

/** Safe decimal rounding to 2 places using integer math to avoid float drift */
export function roundMoney(value: number | string): number {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function toMoneyString(value: number | string): string {
  return roundMoney(value).toFixed(2);
}

export function generateDocNumber(prefix: string, seq?: number): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix =
    seq !== undefined
      ? String(seq).padStart(4, '0')
      : Math.floor(1000 + Math.random() * 9000).toString();
  return `${prefix}-${y}${m}${d}-${suffix}`;
}

export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  sortBy?: string;

  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}

export function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsv(headers: string[], rows: unknown[][]): string {
  return [
    headers.map(csvEscape).join(','),
    ...rows.map((r) => r.map(csvEscape).join(',')),
  ].join('\r\n');
}
