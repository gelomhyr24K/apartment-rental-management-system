import { Injectable } from '@nestjs/common';

/**
 * Application health check service.
 * Kept minimal. No business logic.
 */
@Injectable()
export class AppService {
  getHello(): { status: string } {
    return { status: 'ok' };
  }
}
