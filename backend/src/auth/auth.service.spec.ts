import {
  HttpException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { TermiiOtpProvider } from './termii-otp.provider';

describe('AuthService', () => {
  const database = {
    otpChallenge: {
      findFirst: jest.fn(),
      create: jest.fn(),
      $queryRaw: jest.fn(),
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

  const configureProvider = () => {
    config.get.mockImplementation((key: string) =>
      key === 'DATABASE_URL' ||
      key === 'TERMII_API_KEY' ||
      key === 'TERMII_BASE_URL' ||
      key === 'TERMII_SENDER_ID'
        ? 'configured'
        : undefined,
    );
  };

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

  it('enforces the per-phone resend cooldown before contacting Termii', async () => {
    configureProvider();
    database.$queryRaw.mockResolvedValue([]);

    const error = service.requestOtp('+2348012345678');
    await expect(error).rejects.toBeInstanceOf(HttpException);
    await expect(error).rejects.toMatchObject({ status: 429 });
    expect(termii.sendOtp).not.toHaveBeenCalled();
  });

  it('stores the provider challenge after a successful OTP request', async () => {
    configureProvider();
    database.$queryRaw.mockResolvedValue([{ phoneNumber: '+2348012345678' }]);
    termii.sendOtp.mockResolvedValue({ pinId: 'provider_pin_1' });
    database.otpChallenge.create.mockResolvedValue({ id: 'challenge_1' });

    await expect(service.requestOtp('+2348012345678')).resolves.toEqual({
      accepted: true,
    });

    expect(termii.sendOtp).toHaveBeenCalledWith(
      '+2348012345678',
      5,
      3,
    );
    expect(database.otpChallenge.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        phoneNumber: '+2348012345678',
        provider: 'termii',
        providerPinId: 'provider_pin_1',
        expiresAt: expect.any(Date),
      }),
    });
  });

  it('rejects verification when no unexpired challenge exists', async () => {
    configureProvider();
    database.otpChallenge.findFirst.mockResolvedValue(null);

    await expect(
      service.verifyOtp('+2348012345678', '123456'),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(termii.verifyOtp).not.toHaveBeenCalled();
    expect(database.otpChallenge.updateMany).not.toHaveBeenCalled();
  });

  it('requires provider verification before consuming a challenge', async () => {
    configureProvider();
    database.otpChallenge.findFirst.mockResolvedValue({
      id: 'challenge_1',
      providerPinId: 'provider_pin_1',
    });
    termii.verifyOtp.mockResolvedValue(false);

    await expect(
      service.verifyOtp('+2348012345678', '123456'),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(database.otpChallenge.updateMany).not.toHaveBeenCalled();
  });

  it('consumes a challenge only after successful provider verification', async () => {
    configureProvider();
    database.otpChallenge.findFirst.mockResolvedValue({
      id: 'challenge_1',
      providerPinId: 'provider_pin_1',
    });
    termii.verifyOtp.mockResolvedValue(true);
    database.otpChallenge.updateMany.mockResolvedValue({ count: 1 });

    await expect(
      service.verifyOtp('+2348012345678', '123456'),
    ).resolves.toEqual({ verified: true });

    expect(database.otpChallenge.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'challenge_1',
        consumedAt: null,
        expiresAt: { gt: expect.any(Date) },
      },
      data: { consumedAt: expect.any(Date) },
    });
  });

  it('rejects a replay when the atomic challenge-consume update loses a race', async () => {
    configureProvider();
    database.otpChallenge.findFirst.mockResolvedValue({
      id: 'challenge_1',
      providerPinId: 'provider_pin_1',
    });
    termii.verifyOtp.mockResolvedValue(true);
    database.otpChallenge.updateMany.mockResolvedValue({ count: 0 });

    await expect(
      service.verifyOtp('+2348012345678', '123456'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
