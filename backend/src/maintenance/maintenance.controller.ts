import {
  Controller,
  Get,
  Headers,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'node:crypto';
import { MaintenanceService } from './maintenance.service';

@Controller('maintenance')
export class MaintenanceController {
  constructor(
    private readonly maintenance: MaintenanceService,
    private readonly config: ConfigService,
  ) {}

  @Get('cleanup')
  async cleanup(@Headers('authorization') authorization?: string) {
    const expected = this.config.get<string>('CRON_SECRET');
    if (!expected || expected.length < 32) {
      throw new ServiceUnavailableException({
        code: 'MAINTENANCE_NOT_CONFIGURED',
        message: 'Scheduled maintenance is not configured.',
      });
    }

    const supplied = authorization?.startsWith('Bearer ')
      ? authorization.slice('Bearer '.length)
      : '';
    const expectedBuffer = Buffer.from(expected);
    const suppliedBuffer = Buffer.from(supplied);
    const matches =
      expectedBuffer.length === suppliedBuffer.length &&
      timingSafeEqual(expectedBuffer, suppliedBuffer);

    if (!matches) {
      throw new UnauthorizedException({
        code: 'MAINTENANCE_UNAUTHORIZED',
        message: 'Unauthorized.',
      });
    }

    return this.maintenance.cleanupExpiredOtpData();
  }
}
