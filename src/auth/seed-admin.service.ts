import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service.js';

/**
 * SeedAdminService — idempotent system-administrator seeding.
 *
 * Seeds the default authorized administrator account for the application.
 * The seed is:
 *  - idempotent (repeated runs never duplicate the admin),
 *  - credential-driven (values come from environment variables via ConfigService),
 *  - hash-only (passwords are stored as bcrypt hashes, never plaintext).
 */
@Injectable()
export class SeedAdminService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedAdminService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Run admin seeding automatically upon application bootstrap.
   */
  async onApplicationBootstrap(): Promise<void> {
    await this.seed();
  }

  /**
   * Seed the admin user if configured in environment variables.
   * Never hardcodes passwords or credentials in source code.
   */
  async seed(): Promise<void> {
    const name = this.configService.get<string>('ADMIN_NAME', 'Administrator');
    const email = this.configService.get<string>('ADMIN_EMAIL');
    const password = this.configService.get<string>('ADMIN_PASSWORD');

    if (!email || !password) {
      this.logger.warn(
        'ADMIN_EMAIL or ADMIN_PASSWORD not configured; skipping automatic admin seeding.',
      );
      return;
    }

    const admin = await this.usersService.seedAdmin(name, email, password);

    if (admin) {
      this.logger.log(`Admin seed ready: id=${admin.id}, email=${admin.email}`);
    }
  }
}
