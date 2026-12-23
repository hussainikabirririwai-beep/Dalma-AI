import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

const RETENTION_GRACE_MS = 24 * 60 * 60 * 1000;

export interface CleanupResult {
  otpChallengesDeleted: number;
  otpThrottleRowsDeleted: number;
}

@Injectable()
export class MaintenanceService {
  constructor(private readonly database: DatabaseService) {}

  async cleanupExpiredOtpData(): Promise<CleanupResult> {
    const cutoff = new Date(Date.now() - RETENTION_GRACE_MS);

    const [challenges, throttleRows] = await this.database.$transaction([
      this.database.otpChallenge.deleteMany({
        where: {
          OR: [
            { expiresAt: { lt: cutoff } },
            { consumedAt: { lt: cutoff } },
          ],
        },
      }),
      this.database.otpRequestThrottle.deleteMany({
        where: { lastRequestedAt: { lt: cutoff } },
      }),
    ]);

    return {
      otpChallengesDeleted: challenges.count,
      otpThrottleRowsDeleted: throttleRows.count,
    };
  }
}
