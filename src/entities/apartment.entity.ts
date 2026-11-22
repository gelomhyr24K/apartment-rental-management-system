import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
} from 'typeorm';
import type { Rental } from './rental.entity.js';

export enum ApartmentStatus {
  AVAILABLE = 'Available',
  OCCUPIED = 'Occupied',
  MAINTENANCE = 'Maintenance',
}

/**
 * Apartment entity.
 *
 * Table: `apartments`
 * - id: BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY
 * - unit_number: VARCHAR(45) UNIQUE NOT NULL
 * - type: VARCHAR(45) NOT NULL
 * - monthly_rent: DECIMAL(10,2) NOT NULL DEFAULT 0.00 (must be positive)
 * - bedrooms: TINYINT UNSIGNED NOT NULL DEFAULT 0
 * - bathrooms: DECIMAL(3,1) NOT NULL DEFAULT 1.0
 * - status: ENUM('Available','Occupied','Maintenance') NOT NULL DEFAULT 'Available'
 * - description: TEXT NULLABLE
 * - created_at: TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
 * - updated_at: TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
 */
@Entity('apartments')
export class Apartment {
  @PrimaryGeneratedColumn({ unsigned: true, type: 'bigint' })
  id: number;

  @Column({
    name: 'unit_number',
    type: 'varchar',
    length: 45,
    unique: true,
    comment: 'Human-readable unit identifier; unique to avoid duplicate units',
  })
  unit_number: string;

  @Column({
    type: 'varchar',
    length: 45,
    comment: 'e.g., Apartment, Studio, Penthouse',
  })
  type: string;

  @Column({
    name: 'monthly_rent',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: '0.00',
    transformer: {
      to: (value: number) => value,
      from: (value: string | number) => Number(value),
    },
    comment: 'Monthly rent in local currency; must be positive',
  })
  monthly_rent: number;

  @Column({
    type: 'tinyint',
    unsigned: true,
    default: 0,
    transformer: {
      to: (value: number) => value,
      from: (value: string | number) => Number(value),
    },
    comment: 'Bedroom count; non-negative',
  })
  bedrooms: number;

  @Column({
    type: 'decimal',
    precision: 3,
    scale: 1,
    default: '1.0',
    transformer: {
      to: (value: number) => value,
      from: (value: string | number) => Number(value),
    },
    comment: 'Bathroom count; non-negative',
  })
  bathrooms: number;

  @Index()
  @Column({
    type: 'enum',
    enum: ApartmentStatus,
    default: ApartmentStatus.AVAILABLE,
    comment: 'Current availability state',
  })
  status: ApartmentStatus;

  @Column({
    type: 'text',
    nullable: true,
    comment: 'Optional free-text description',
  })
  description: string | null;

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

  @OneToMany('Rental', 'apartment')
  rentals?: Rental[];
}
