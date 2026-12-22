import { Injectable, ServiceUnavailableException } from '@nestjs/common';

@Injectable()
export class AuthService {
  async requestOtp(_phoneNumber: string): Promise<{ accepted: boolean }> {
    // Fail closed until a real SMS provider, delivery status handling,
    // OTP hashing, expiry, attempt limits and abuse controls are configured.
    throw new ServiceUnavailableException({
      code: 'OTP_PROVIDER_NOT_CONFIGURED',
      message: 'Phone verification is not available yet.',
    });
  }

  async verifyOtp(
    _phoneNumber: string,
    _code: string,
  ): Promise<{ verified: boolean }> {
    // Never accept a hard-coded or mock OTP.
    throw new ServiceUnavailableException({
      code: 'OTP_VERIFICATION_NOT_CONFIGURED',
      message: 'Phone verification is not available yet.',
    });
  }
}
