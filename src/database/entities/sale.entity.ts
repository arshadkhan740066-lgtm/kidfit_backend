import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import {
  PaymentStatus,
  ReturnDisposition,
  SaleStatus,
} from '../../common/enums';
import { Customer } from './party.entity';
import { ProductVariant } from './product.entity';
import { Location } from './inventory.entity';
import { User } from './auth.entity';

@Entity('sales')
export class Sale {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 50, unique: true })
  invoiceNumber: string;

  @ManyToOne(() => Customer, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer | null;

  @Column({ name: 'customer_id', type: 'uuid', nullable: true })
  customerId: string | null;

  @Column({ type: 'varchar', length: 140, default: 'Walk-in Customer' })
  customerNameSnapshot: string;

  @ManyToOne(() => Location, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'location_id' })
  location: Location;

  @Column({ name: 'location_id', type: 'uuid' })
  locationId: string;

  @Column({ type: 'date' })
  saleDate: string;

  @Column({ type: 'enum', enum: SaleStatus, default: SaleStatus.DRAFT })
  status: SaleStatus;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.UNPAID,
  })
  paymentStatus: PaymentStatus;

  @Column({ type: 'boolean', default: false })
  stockDeducted: boolean;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  subtotal: string;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  discountAmount: string;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  taxAmount: string;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  shippingAmount: string;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  roundingAmount: string;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  totalAmount: string;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  paidAmount: string;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 120, nullable: true, unique: true })
  confirmIdempotencyKey: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by_id' })
  createdBy: User | null;

  @Column({ name: 'created_by_id', type: 'uuid', nullable: true })
  createdById: string | null;

  @OneToMany(() => SaleItem, (item) => item.sale, { cascade: true })
  items: SaleItem[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('sale_items')
export class SaleItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Sale, (sale) => sale.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sale_id' })
  sale: Sale;

  @Column({ name: 'sale_id', type: 'uuid' })
  saleId: string;

  @ManyToOne(() => ProductVariant, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'variant_id' })
  variant: ProductVariant;

  @Column({ name: 'variant_id', type: 'uuid' })
  variantId: string;

  @Column({ type: 'varchar', length: 160 })
  productNameSnapshot: string;

  @Column({ type: 'varchar', length: 80 })
  skuSnapshot: string;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  unitPrice: string;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  unitCostSnapshot: string;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  discountAmount: string;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0 })
  taxRate: string;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  lineTotal: string;
}

@Entity('returns')
export class ReturnRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 50, unique: true })
  returnNumber: string;

  @ManyToOne(() => Sale, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'sale_id' })
  sale: Sale;

  @Column({ name: 'sale_id', type: 'uuid' })
  saleId: string;

  @Column({ type: 'varchar', length: 200 })
  reason: string;

  @Column({ type: 'enum', enum: ReturnDisposition })
  disposition: ReturnDisposition;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  refundAmount: string;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  exchangeDifference: string;

  @Column({ type: 'boolean', default: false })
  inspected: boolean;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by_id' })
  createdBy: User | null;

  @Column({ name: 'created_by_id', type: 'uuid', nullable: true })
  createdById: string | null;

  @OneToMany(() => ReturnItem, (item) => item.returnRecord, { cascade: true })
  items: ReturnItem[];

  @CreateDateColumn()
  createdAt: Date;
}

@Entity('return_items')
export class ReturnItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ReturnRecord, (ret) => ret.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'return_id' })
  returnRecord: ReturnRecord;

  @Column({ name: 'return_id', type: 'uuid' })
  returnId: string;

  @ManyToOne(() => SaleItem, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'sale_item_id' })
  saleItem: SaleItem;

  @Column({ name: 'sale_item_id', type: 'uuid' })
  saleItemId: string;

  @ManyToOne(() => ProductVariant, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'variant_id' })
  variant: ProductVariant;

  @Column({ name: 'variant_id', type: 'uuid' })
  variantId: string;

  @ManyToOne(() => ProductVariant, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'exchange_variant_id' })
  exchangeVariant: ProductVariant | null;

  @Column({ name: 'exchange_variant_id', type: 'uuid', nullable: true })
  exchangeVariantId: string | null;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'varchar', length: 60, default: 'SELLABLE' })
  condition: string;

  @Column({ type: 'boolean', default: false })
  restocked: boolean;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  refundAmount: string;
}
