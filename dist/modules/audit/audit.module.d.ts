import { Repository, EntityManager } from 'typeorm';
import { AuditLog, Notification } from '../../database/entities';
import { AuthUser } from '../../common/decorators/current-user.decorator';
export declare class AuditService {
    private readonly auditRepo;
    private readonly notifRepo;
    constructor(auditRepo: Repository<AuditLog>, notifRepo: Repository<Notification>);
    log(params: {
        actor?: Pick<AuthUser, 'id' | 'name'> | null;
        action: string;
        entity: string;
        entityId?: string | null;
        metadata?: Record<string, unknown> | null;
    }, manager?: EntityManager): Promise<void>;
    notify(params: {
        title: string;
        message: string;
        type?: string;
        link?: string | null;
    }, manager?: EntityManager): Promise<Notification>;
}
export declare class AuditModule {
}
