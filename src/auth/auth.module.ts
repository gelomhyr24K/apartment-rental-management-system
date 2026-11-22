import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../entities/user.entity.js';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtStrategy } from './strategy/jwt.strategy.js';
import { JwtAuthGuard } from './guard/jwt-auth.guard.js';
import { SeedAdminService } from './seed-admin.service.js';

/**
 * AuthModule — the authentication security layer.
 *
 * Responsibilities:
 * - POST /auth/login (public)
 * - GET  /auth/me    (protected by JwtAuthGuard)
 * - JwtStrategy + JwtAuthGuard
 * - JWT signing via dynamic ConfigService configuration
 * - Administrator seeding on bootstrap
 */
@Module({
  imports: [
    UsersModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const secret = configService.get<string>('JWT_SECRET');
        if (!secret) {
          throw new Error('JWT_SECRET is not configured in environment variables');
        }
        return {
          secret,
          signOptions: {
            expiresIn: (configService.get<string>('JWT_EXPIRES_IN', '1d')) as any,
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, JwtAuthGuard, SeedAdminService],
  exports: [AuthService, JwtAuthGuard, SeedAdminService],
})
export class AuthModule {}
