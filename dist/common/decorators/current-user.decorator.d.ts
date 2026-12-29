export interface AuthUser {
    id: string;
    email: string;
    name: string;
    phone?: string | null;
    roleId: string;
    roleName: string;
    permissions: string[];
}
export declare const CurrentUser: (...dataOrPipes: unknown[]) => ParameterDecorator;
