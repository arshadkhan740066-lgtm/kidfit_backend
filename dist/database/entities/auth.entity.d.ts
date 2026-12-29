import { EntityStatus } from '../../common/enums';
export declare class Permission {
    id: string;
    key: string;
    module: string;
    description: string | null;
    createdAt: Date;
}
export declare class Role {
    id: string;
    name: string;
    description: string | null;
    isSystem: boolean;
    permissions: Permission[];
    users: User[];
    createdAt: Date;
    updatedAt: Date;
}
export declare class User {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    passwordHash: string;
    refreshTokenHash: string | null;
    status: EntityStatus;
    role: Role;
    roleId: string;
    lastLoginAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}
