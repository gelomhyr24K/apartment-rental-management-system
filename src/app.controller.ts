import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { AppService } from './app.service.js';

/**
 * Application health check controller.
 * GET /health returns a minimal { status: "ok" } response to verify the
 * NestJS application is reachable.
 * It exposes no secrets: no DB credentials, no JWT secrets, no env contents.
 */
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  @HttpCode(HttpStatus.OK)
  getHealth(): { status: string } {
    return { status: 'ok' };
  }
}
