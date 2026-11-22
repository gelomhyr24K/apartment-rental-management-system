import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JwtAuthGuard — enforces `Authorization: Bearer <JWT>` on protected routes.
 *
 * Delegates to passport-jwt via AuthGuard('jwt'). Missing, malformed,
 * expired, or invalid tokens produce a 401 Unauthorized at the NestJS level.
 * The guard exposes no internal detail to the client.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
