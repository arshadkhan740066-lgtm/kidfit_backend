import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './auth.entity';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 140 })
  title: string;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'varchar', length: 40, default: 'INFO' })
  type: string; // 'LOW_STOCK' | 'ORDER' | 'PAYMENT' | 'INFO'

  @Column({ type: 'boolean', default: false })
  isRead: boolean;

  @Column({ type: 'varchar', length: 200, nullable: true })
  link: string | null;

  @CreateDateColumn()
  createdAt: Date;
}

@Entity('audit_logs')
@Index(['entity', 'createdAt'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'actor_id' })
  actor: User | null;

  @Column({ name: 'actor_id', type: 'uuid', nullable: true })
  actorId: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  actorName: string | null;

  @Column({ type: 'varchar', length: 80 })
  action: string;

  @Column({ type: 'varchar', length: 80 })
  entity: string;

  @Column({ type: 'varchar', length: 80, nullable: true })
  entityId: string | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown> | null;

  @CreateDateColumn()
  createdAt: Date;
}

@Entity('business_settings')
export class BusinessSetting {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 80, unique: true, default: 'default' })
  key: string;

  @Column({ type: 'varchar', length: 140, default: 'KidFit' })
  businessName: string;

  @Column({ type: 'varchar', length: 160, nullable: true })
  tagline: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 160, nullable: true })
  email: string | null;

  @Column({ type: 'text', nullable: true })
  address: string | null;

  @Column({ type: 'varchar', length: 40, nullable: true })
  gstin: string | null;

  @Column({ type: 'varchar', length: 10, default: 'INR' })
  currency: string;

  @Column({ type: 'varchar', length: 60, default: 'Asia/Kolkata' })
  timezone: string;

  @Column({ type: 'varchar', length: 30, default: 'DD-MM-YYYY' })
  dateFormat: string;

  @Column({ type: 'varchar', length: 20, default: 'INV' })
  invoicePrefix: string;

  @Column({ type: 'varchar', length: 20, default: 'PO' })
  purchasePrefix: string;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 12 })
  defaultTaxRate: string;

  @Column({ type: 'varchar', length: 40, default: 'WEIGHTED_AVERAGE' })
  stockValuationMethod: string;

  @Column({ type: 'boolean', default: true })
  lowStockAlertsEnabled: boolean;

  @Column({ type: 'varchar', length: 500, nullable: true })
  logoUrl: string | null;

  @UpdateDateColumn()
  updatedAt: Date;
}
