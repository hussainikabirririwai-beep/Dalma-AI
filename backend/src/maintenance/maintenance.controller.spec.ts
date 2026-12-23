import { ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MaintenanceController } from './maintenance.controller';
import { MaintenanceService } from './maintenance.service';

describe('MaintenanceController', () => {
  const secret = 'a'.repeat(48);
  const cleanupExpiredOtpData = jest.fn();

  let controller: MaintenanceController;
  let config: { get: jest.Mock };

  beforeEach(() => {
    jest.clearAllMocks();
    config = { get: jest.fn().mockReturnValue(secret) };
    controller = new MaintenanceController(
      { cleanupExpiredOtpData } as unknown as MaintenanceService,
      config as unknown as ConfigService,
    );
  });

  it('rejects cleanup when the cron secret is not configured', async () => {
    config.get.mockReturnValue('');
    await expect(controller.cleanup('Bearer anything')).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    expect(cleanupExpiredOtpData).not.toHaveBeenCalled();
  });

  it('rejects missing or incorrect authorization', async () => {
    await expect(controller.cleanup(undefined)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    await expect(controller.cleanup('Bearer wrong')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(cleanupExpiredOtpData).not.toHaveBeenCalled();
  });

  it('runs cleanup only with the configured bearer secret', async () => {
    cleanupExpiredOtpData.mockResolvedValue({
      otpChallengesDeleted: 2,
      otpThrottleRowsDeleted: 3,
    });

    await expect(controller.cleanup(`Bearer ${secret}`)).resolves.toEqual({
      otpChallengesDeleted: 2,
      otpThrottleRowsDeleted: 3,
    });
    expect(cleanupExpiredOtpData).toHaveBeenCalledTimes(1);
  });
});
