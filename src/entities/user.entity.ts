import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * User entity (system authentication only).
 *
 * This is NOT the business "Tenant" record. Users authenticate against this
 * table through POST /auth/login. It is not used for any business CRUD.
 *
 * Security rules:
 * - passwordHash stores a bcrypt hash ONLY. Never plaintext.
 * - passwordHash is NEVER serialized to API responses.
 * - Password is never stored in plaintext.
 */
@Entity('users')
export class User {
  @PrimaryGeneratedColumn({ unsigned: true, type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', length: 191, comment: 'admin display name' })
  name: string;

  @Column({
    type: 'varchar',
    length: 191,
    unique: true,
    comment: 'login identifier',
  })
  email: string;

  /**
   * bcrypt hash only. Never plaintext, never exposed via API.
   * Stored in column `password_hash` in MySQL per database specification.
   */
  @Column({
    name: 'password_hash',
    type: 'varchar',
    length: 255,
    comment: 'bcrypt password hash only',
  })
  passwordHash: string;

  /**
   * Simplified role for the administrative system. Defaults to 'admin'.
   */
  @Column({
    type: 'varchar',
    length: 45,
    default: 'admin',
    comment: 'auth role (admin for this system)',
  })
  role: string;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    comment: 'record creation time',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
    comment: 'last update time',
  })
  updatedAt: Date;
}
