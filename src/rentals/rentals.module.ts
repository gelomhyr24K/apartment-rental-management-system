import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Rental } from '../entities/rental.entity.js';
import { Apartment } from '../entities/apartment.entity.js';
import { Tenant } from '../entities/tenant.entity.js';
import { RentalsController } from './rentals.controller.js';
import { RentalsService } from './rentals.service.js';

/**
 * RentalsModule — encapsulates the Rentals business module.
 * Exposes rental management endpoints and coordinates relationships between Tenants and Apartments.
 */
@Module({
  imports: [TypeOrmModule.forFeature([Rental, Apartment, Tenant])],
  controllers: [RentalsController],
  providers: [RentalsService],
  exports: [RentalsService, TypeOrmModule],
})
export class RentalsModule {}
