import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../entities/user.entity.js';
import { UsersService } from './users.service.js';

/**
 * UsersModule owns the system authentication User entity and its service.
 *
 * Security layer only: this module never owns business CRUD for apartments,
 * tenants, or rentals. It is imported by AuthModule so the authentication
 * flow has access to User persistence.
 */
@Module({
  imports: [TypeOrmModule.forFeature([User])],
  exports: [UsersService],
  controllers: [],
  providers: [UsersService],
})
export class UsersModule {}
