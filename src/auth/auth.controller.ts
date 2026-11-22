import {
  Controller,
  Post,
  Get,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
  Body,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthService, LoginResponse, SafeUser } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './guard/jwt-auth.guard.js';

interface AuthenticatedRequest {
  user?: SafeUser;
}

/**
 * AuthController exposes the authentication endpoints.
 *
 * POST /auth/login — public; validates credentials and returns a JWT.
 * GET  /auth/me    — protected by JwtAuthGuard; returns the current user.
 */
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Authenticate and issue a JWT.
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto): Promise<LoginResponse> {
    const { email, password } = loginDto;
    return this.authService.login(email, password);
  }

  /**
   * Return the authenticated user identity.
   * Protected with JwtAuthGuard. Missing, invalid, or expired tokens are rejected with 401.
   */
  @UseGuards(JwtAuthGuard)
  @Get('me')
  @HttpCode(HttpStatus.OK)
  async me(@Request() req: AuthenticatedRequest): Promise<SafeUser> {
    const user = req.user;
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }
}
