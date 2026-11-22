import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';

export interface SafeUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface LoginResponse {
  access_token: string;
  user: SafeUser;
}

/**
 * AuthService ties authentication together:
 *
 * POST /auth/login
 *   1. Find user by email.
 *   2. bcrypt.compare(submitted, stored passwordHash).
 *   3. On match, sign a minimal JWT.
 *   4. Return { access_token, user } — never a hash or secret.
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Verify credentials.
   * UNKNOWN email and WRONG password share the exact same generic error message
   * to avoid account enumeration.
   */
  async validateUser(email: string, password: string): Promise<SafeUser> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const matches = await this.usersService.verifyPassword(
      password,
      user.passwordHash,
    );

    if (!matches) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      id: Number(user.id),
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }

  /**
   * Authenticate and issue an access token.
   */
  async login(email: string, password: string): Promise<LoginResponse> {
    const user = await this.validateUser(email, password);

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      access_token: accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}
