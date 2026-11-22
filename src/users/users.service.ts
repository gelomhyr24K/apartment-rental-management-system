import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity.js';

/**
 * UsersService manages the system `users` table used for authentication.
 *
 * It is a security layer over the business modules. It does not implement any
 * business CRUD for apartments, tenants, or rentals.
 */
@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  /**
   * Find a user by email. Returns null when the email is unknown.
   *
   * Deliberately returns the same "invalid credentials" path for both a
   * missing email and a wrong password, so the API does not reveal which
   * field was wrong.
   */
  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  /**
   * Find a user by id. Returns null when the id is unknown.
   */
  async findById(id: number): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  /**
   * Hash a plaintext password with bcrypt. Called only while creating the
   * seeded administrator account.
   */
  async hashPassword(plaintextPassword: string): Promise<string> {
    return bcrypt.hash(plaintextPassword, 10);
  }

  /**
   * Verify a submitted password against the stored bcrypt hash.
   */
  async verifyPassword(
    plaintextPassword: string,
    passwordHash: string,
  ): Promise<boolean> {
    return bcrypt.compare(plaintextPassword, passwordHash);
  }

  /**
   * Seed one administrator account idempotently.
   *
   * The admin credentials come from environment configuration so the seed
   * never hardcodes a real secret. Calling this repeatedly never creates a
   * second admin: it only fills in empty credentials for the existing admin.
   */
  async seedAdmin(
    name: string,
    email: string,
    password: string,
  ): Promise<User | null> {
    const existing = await this.usersRepository.findOne({
      where: { email },
    });

    if (existing) {
      // Idempotent: if the admin already exists, only fill in missing fields.
      const changed =
        !existing.name ||
        !existing.passwordHash ||
        existing.role !== 'admin';

      if (changed) {
        existing.name = existing.name || name;
        existing.role = existing.role || 'admin';

        if (!existing.passwordHash) {
          existing.passwordHash = await this.hashPassword(password);
        }

        await this.usersRepository.save(existing);
      }

      this.logger.log(`Admin user already present (id=${existing.id}).`);
      return existing;
    }

    const admin = this.usersRepository.create({
      name,
      email,
      passwordHash: await this.hashPassword(password),
      role: 'admin',
    });

    const saved = await this.usersRepository.save(admin);
    this.logger.log(`Seeded admin user (id=${saved.id}).`);
    return saved;
  }
}
