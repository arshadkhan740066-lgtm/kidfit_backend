import { Injectable, Module, Global } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { AuditLog, Notification } from '../../database/entities';
import { AuthUser } from '../../common/decorators/current-user.decorator';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditRepo: Repository<AuditLog>,
    @InjectRepository(Notification)
    private readonly notifRepo: Repository<Notification>,
  ) {}

  async log(
    params: {
      actor?: Pick<AuthUser, 'id' | 'name'> | null;
      action: string;
      entity: string;
      entityId?: string | null;
      metadata?: Record<string, unknown> | null;
    },
    manager?: EntityManager,
  ): Promise<void> {
    const repo = manager ? manager.getRepository(AuditLog) : this.auditRepo;
    const entry = repo.create({
      actorId: params.actor?.id ?? null,
      actorName: params.actor?.name ?? 'System',
      action: params.action,
      entity: params.entity,
      entityId: params.entityId ?? null,
      metadata: params.metadata ?? null,
    });
    await repo.save(entry);
  }

  async notify(
    params: {
      title: string;
      message: string;
      type?: string;
      link?: string | null;
    },
    manager?: EntityManager,
  ): Promise<Notification> {
    const repo = manager
      ? manager.getRepository(Notification)
      : this.notifRepo;
    return repo.save(
      repo.create({
        title: params.title,
        message: params.message,
        type: params.type ?? 'INFO',
        link: params.link ?? null,
        isRead: false,
      }),
    );
  }
}

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([AuditLog, Notification])],
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
