import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { User } from '../entities/user.entity.js';
import { Apartment } from '../entities/apartment.entity.js';
import { Tenant } from '../entities/tenant.entity.js';
import { Rental } from '../entities/rental.entity.js';

/**
 * Database configuration.
 * Reads ALL values from environment variables (never hardcoded).
 * synchronize: true is a DEVELOPMENT convenience only.
 */
export const databaseConfig = (configService: ConfigService): TypeOrmModuleOptions => {
  return {
    type: 'mysql',
    host: configService.get<string>('DB_HOST', '127.0.0.1'),
    port: configService.get<number>('DB_PORT', 3306),
    username: configService.get<string>('DB_USERNAME', 'root'),
    password: configService.get<string>('DB_PASSWORD', ''),
    database: configService.get<string>('DB_DATABASE', 'arms_db'),
    entities: [User, Apartment, Tenant, Rental],
    autoLoadEntities: true,
    synchronize: true,
    // Fail fast on connection failure so errors are reported explicitly
    retryAttempts: 0,
    retryDelay: 1000,
    logging: configService.get<boolean>('TYPEORM_LOGGING', false),
  };
};

export const databaseConfigAsync = {
  imports: [ConfigModule],
  useFactory: (configService: ConfigService) => databaseConfig(configService),
  inject: [ConfigService],
};
