import {
  Controller,
  Get,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../database/database.service';

@Controller('health')
export class HealthController {
  constructor(
    private readonly database: DatabaseService,
    private readonly config: ConfigService,
  ) {}

  @Get()
  getHealth(): { status: 'ok'; service: 'dalma-backend' } {
    return {
      status: 'ok',
      service: 'dalma-backend',
    };
  }

  @Get('ready')
  async getReadiness(): Promise<{
    status: 'ready';
    service: 'dalma-backend';
    checks: { database: 'ok' };
  }> {
    if (!this.config.get<string>('DATABASE_URL')) {
      throw new HttpException(
        {
          status: 'not_ready',
          service: 'dalma-backend',
          checks: { database: 'not_configured' },
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    try {
      await this.database.$queryRaw`SELECT 1`;
    } catch {
      throw new HttpException(
        {
          status: 'not_ready',
          service: 'dalma-backend',
          checks: { database: 'unavailable' },
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    return {
      status: 'ready',
      service: 'dalma-backend',
      checks: { database: 'ok' },
    };
  }
}
