import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Apartment } from '../entities/apartment.entity.js';
import { Rental } from '../entities/rental.entity.js';
import { ApartmentsController } from './apartments.controller.js';
import { ApartmentsService } from './apartments.service.js';

/**
 * ApartmentsModule — encapsulates the Apartments business module.
 * Exposes the 7 CRUD endpoints and persists data via TypeOrmModule.
 */
@Module({
  imports: [TypeOrmModule.forFeature([Apartment, Rental])],
  controllers: [ApartmentsController],
  providers: [ApartmentsService],
  exports: [ApartmentsService, TypeOrmModule],
})
export class ApartmentsModule {}
