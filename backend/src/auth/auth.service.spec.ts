import { ConfigService } from '@nestjs/config';
import { ServiceUnavailableException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { TermiiOtpProvider } from './termii-otp.provider';

describe('AuthService', () => {
  const database = {
    otpChallenge: {
      findFirst: jest.fn(),
      create: jest.fn(),
      updateMany: jest.fn(),
    },
  };
  const termii = {
    sendOtp: jest.fn(),
    verifyOtp: jest.fn(),
  };
  const config = {
    get: jest.fn(),
  };

  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(
      database as never,
      termii as unknown as TermiiOtpProvider,
      config as unknown as ConfigService,
    );
  });

  it('fails closed when Termii or the database is not configured', async () => {
    config.get.mockReturnValue(undefined);
    await expect(service.requestOtp('+2348012345678')).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    expect(termii.sendOtp).not.toHaveBeenCalled();
  });

  it('requires provider verification before consuming a challenge', async () => {
    config.get.mockImplementation((key: string) =>
      key === 'DATABASE_URL' ||
      key === 'TERMII_API_KEY' ||
      key === 'TERMII_BASE_URL' ||
      key === 'TERMII_SENDER_ID'
        ? 'configured'
        : undefined,
    );
    database.otpChallenge.findFirst.mockResolvedValue({
      id: 'challenge_1',
      providerPinId: 'provider_pin_1',
    });
    termii.verifyOtp.mockResolvedValue(false);

    await expect(
      service.verifyOtp('+2348012345678', '123456'),
    ).rejects.toThrow();

    expect(database.otpChallenge.updateMany).not.toHaveBeenCalled();
  });
});
