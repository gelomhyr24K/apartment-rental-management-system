import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import type { Tenant } from './tenant.entity.js';
import type { Apartment } from './apartment.entity.js';

export enum RentalStatus {
  ACTIVE = 'Active',
  ENDED = 'Ended',
  CANCELLED = 'Cancelled',
}

/**
 * Rental entity.
 *
 * Table: `rentals`
 * - id: BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY
 * - tenant_id: BIGINT UNSIGNED NOT NULL, FK referencing `tenants.id`
 * - apartment_id: BIGINT UNSIGNED NOT NULL, FK referencing `apartments.id`
 * - start_date: DATE NOT NULL
 * - end_date: DATE NULLABLE
 * - monthly_rent: DECIMAL(10,2) NOT NULL DEFAULT 0.00 (must be positive)
 * - status: ENUM('Active','Ended','Cancelled') NOT NULL DEFAULT 'Active'
 * - created_at: TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
 * - updated_at: TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
 */
@Entity('rentals')
export class Rental {
  @PrimaryGeneratedColumn({ unsigned: true, type: 'bigint' })
  id: number;

  @Index()
  @Column({
    name: 'tenant_id',
    type: 'bigint',
    unsigned: true,
    transformer: {
      to: (value: number) => value,
      from: (value: string | number) => Number(value),
    },
    comment: 'Foreign key referencing tenants.id',
  })
  tenant_id: number;

  @Index()
  @Column({
    name: 'apartment_id',
    type: 'bigint',
    unsigned: true,
    transformer: {
      to: (value: number) => value,
      from: (value: string | number) => Number(value),
    },
    comment: 'Foreign key referencing apartments.id',
  })
  apartment_id: number;

  @Column({
    name: 'start_date',
    type: 'date',
    transformer: {
      to: (value: string | Date | null | undefined) => {
        if (!value) return value;
        if (value instanceof Date) {
          return value.toISOString().split('T')[0];
        }
        return value;
      },
      from: (value: string | Date | null | undefined) => {
        if (!value) return value;
        if (value instanceof Date) {
          return value.toISOString().split('T')[0];
        }
        return String(value);
      },
    },
    comment: 'Rental start date (YYYY-MM-DD)',
  })
  start_date: string;

  @Column({
    name: 'end_date',
    type: 'date',
    nullable: true,
    transformer: {
      to: (value: string | Date | null | undefined) => {
        if (!value) return null;
        if (value instanceof Date) {
          return value.toISOString().split('T')[0];
        }
        return value;
      },
      from: (value: string | Date | null | undefined) => {
        if (!value) return null;
        if (value instanceof Date) {
          return value.toISOString().split('T')[0];
        }
        return String(value);
      },
    },
    comment: 'Rental end date (YYYY-MM-DD); null when open-ended/active',
  })
  end_date: string | null;

  @Column({
    name: 'monthly_rent',
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string | number) => Number(value),
    },
    comment: 'Monthly rent agreed upon for this rental agreement',
  })
  monthly_rent: number;

  @Index()
  @Column({
    type: 'enum',
    enum: RentalStatus,
    default: RentalStatus.ACTIVE,
    comment: 'Current lifecycle state (Active, Ended, Cancelled)',
  })
  status: RentalStatus;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    comment: 'Record creation time',
  })
  created_at: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
    comment: 'Last update time',
  })
  updated_at: Date;

  @ManyToOne('Tenant', 'rentals', {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'tenant_id' })
  tenant?: Tenant;

  @ManyToOne('Apartment', 'rentals', {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'apartment_id' })
  apartment?: Apartment;
}
