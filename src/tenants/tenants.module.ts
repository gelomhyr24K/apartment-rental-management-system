import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tenant } from '../entities/tenant.entity.js';
import { Rental } from '../entities/rental.entity.js';
import { TenantsController } from './tenants.controller.js';
import { TenantsService } from './tenants.service.js';

/**
 * TenantsModule — encapsulates the Tenants business module.
 * Exposes CRUD and rental history endpoints and persists data via TypeOrmModule.
 */
@Module({
  imports: [TypeOrmModule.forFeature([Tenant, Rental])],
  controllers: [TenantsController],
  providers: [TenantsService],
  exports: [TenantsService, TypeOrmModule],
})
export class TenantsModule {}
