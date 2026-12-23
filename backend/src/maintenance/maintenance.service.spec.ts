import { MaintenanceService } from './maintenance.service';
import { DatabaseService } from '../database/database.service';

describe('MaintenanceService', () => {
  it('deletes only OTP challenges and resend throttle rows older than the 24-hour grace period', async () => {
    const challengeDelete = { count: 2 };
    const throttleDelete = { count: 1 };
    const database = {
      otpChallenge: { deleteMany: jest.fn().mockReturnValue(challengeDelete) },
      otpRequestThrottle: { deleteMany: jest.fn().mockReturnValue(throttleDelete) },
      $transaction: jest.fn().mockImplementation(async (operations) => operations),
    };

    // Prisma's array transaction resolves the operation promises before returning.
    database.$transaction.mockImplementation(async (operations) => {
      return Promise.all(operations);
    });

    const service = new MaintenanceService(database as unknown as DatabaseService);
    await expect(service.cleanupExpiredOtpData()).resolves.toEqual({
      otpChallengesDeleted: 2,
      otpThrottleRowsDeleted: 1,
    });

    const challengeWhere = database.otpChallenge.deleteMany.mock.calls[0][0].where;
    expect(challengeWhere.OR).toHaveLength(2);
    expect(challengeWhere.OR[0].expiresAt.lt).toBeInstanceOf(Date);
    expect(challengeWhere.OR[1].consumedAt.lt).toBeInstanceOf(Date);
    expect(database.otpRequestThrottle.deleteMany).toHaveBeenCalledWith({
      where: { lastRequestedAt: { lt: expect.any(Date) } },
    });
  });
});
