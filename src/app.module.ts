import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from './config/database.config.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { ApartmentsModule } from './apartments/apartments.module.js';
import { TenantsModule } from './tenants/tenants.module.js';
import { RentalsModule } from './rentals/rentals.module.js';

/**
 * AppModule — root module of the ARMS backend.
 * - ConfigModule: loads environment variables globally.
 * - TypeOrmModule: connects to MySQL via environment variables.
 * - AuthModule: manages authentication, admin seeding, and JWT protection.
 * - ApartmentsModule: manages apartments CRUD and business rules.
 * - TenantsModule: manages tenants CRUD and business rules.
 * - RentalsModule: manages rentals CRUD and relationships.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) =>
        databaseConfig(configService),
      inject: [ConfigService],
    }),
    AuthModule,
    ApartmentsModule,
    TenantsModule,
    RentalsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
