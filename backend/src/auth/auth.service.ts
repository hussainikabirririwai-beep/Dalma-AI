import {
  HttpException,
  HttpStatus,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../database/database.service';
import { TermiiOtpProvider } from './termii-otp.provider';

@Injectable()
export class AuthService {
  constructor(
    private readonly database: DatabaseService,
    private readonly termii: TermiiOtpProvider,
    private readonly config: ConfigService,
  ) {}

  async requestOtp(phoneNumber: string): Promise<{ accepted: boolean }> {
    this.assertConfigured();

    const reservation = await this.database.$queryRaw<
      Array<{ phoneNumber: string }>
    >`
      INSERT INTO public."OtpRequestThrottle" ("phoneNumber", "lastRequestedAt")
      VALUES (${phoneNumber}, NOW())
      ON CONFLICT ("phoneNumber") DO UPDATE
      SET "lastRequestedAt" = NOW()
      WHERE public."OtpRequestThrottle"."lastRequestedAt"
        <= NOW() - INTERVAL '60 seconds'
      RETURNING "phoneNumber"
    `;

    if (reservation.length === 0) {
      throw new HttpException(
        {
          code: 'OTP_RESEND_COOLDOWN',
          message: 'Please wait before requesting another code.',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const ttl = Number(this.config.get('TERMII_OTP_TTL_MINUTES') ?? 5);
    const attempts = Number(this.config.get('TERMII_OTP_ATTEMPTS') ?? 3);
    const result = await this.termii.sendOtp(phoneNumber, ttl, attempts);

    await this.database.otpChallenge.create({
      data: {
        phoneNumber,
        provider: 'termii',
        providerPinId: result.pinId,
        expiresAt: new Date(Date.now() + ttl * 60_000),
      },
    });

    return { accepted: true };
  }

  async verifyOtp(
    phoneNumber: string,
    code: string,
  ): Promise<{ verified: boolean }> {
    this.assertConfigured();

    const challenge = await this.database.otpChallenge.findFirst({
      where: {
        phoneNumber,
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!challenge) {
      throw new UnauthorizedException({
        code: 'OTP_INVALID_OR_EXPIRED',
        message: 'The verification code is invalid or expired.',
      });
    }

    const verified = await this.termii.verifyOtp(challenge.providerPinId, code);
    if (!verified) {
      throw new UnauthorizedException({
        code: 'OTP_INVALID_OR_EXPIRED',
        message: 'The verification code is invalid or expired.',
      });
    }

    const consumed = await this.database.otpChallenge.updateMany({
      where: {
        id: challenge.id,
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      data: { consumedAt: new Date() },
    });

    if (consumed.count !== 1) {
      throw new UnauthorizedException({
        code: 'OTP_INVALID_OR_EXPIRED',
        message: 'The verification code is invalid or expired.',
      });
    }

    return { verified: true };
  }

  private assertConfigured(): void {
    const required = [
      this.config.get<string>('TERMII_BASE_URL'),
      this.config.get<string>('TERMII_API_KEY'),
      this.config.get<string>('TERMII_SENDER_ID'),
      this.config.get<string>('DATABASE_URL'),
    ];
    if (required.some((value) => !value)) {
      throw new ServiceUnavailableException({
        code: 'OTP_PROVIDER_NOT_CONFIGURED',
        message: 'Phone verification is not available yet.',
      });
    }
  }
}
