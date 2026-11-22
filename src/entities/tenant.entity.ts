import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import type { Rental } from './rental.entity.js';

/**
 * Tenant entity.
 *
 * Table: `tenants`
 * - id: BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY
 * - full_name: VARCHAR(191) NOT NULL
 * - email: VARCHAR(191) NULLABLE (Optional contact email)
 * - phone: VARCHAR(45) NULLABLE (Optional contact phone)
 * - remarks: TEXT NULLABLE (Optional free-text notes)
 * - created_at: TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
 * - updated_at: TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
 *
 * Note: Tenants are business records, NOT application login users.
 * Tenant records are never used for JWT authentication.
 */
@Entity('tenants')
export class Tenant {
  @PrimaryGeneratedColumn({ unsigned: true, type: 'bigint' })
  id: number;

  @Column({
    name: 'full_name',
    type: 'varchar',
    length: 191,
    nullable: false,
    comment: "Tenant's full name",
  })
  full_name: string;

  @Column({
    type: 'varchar',
    length: 191,
    nullable: true,
    default: null,
    comment: 'Optional contact email',
  })
  email: string | null;

  @Column({
    type: 'varchar',
    length: 45,
    nullable: true,
    default: null,
    comment: 'Optional contact phone',
  })
  phone: string | null;

  @Column({
    type: 'text',
    nullable: true,
    default: null,
    comment: 'Optional free-text notes',
  })
  remarks: string | null;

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

  @OneToMany('Rental', 'tenant')
  rentals?: Rental[];
}
