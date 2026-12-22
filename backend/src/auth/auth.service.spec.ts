import { ServiceUnavailableException } from '@nestjs/common';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    service = new AuthService();
  });

  it('does not claim to send an OTP without a configured provider', async () => {
    await expect(service.requestOtp('+2348012345678')).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('does not accept a mock OTP without a configured verifier', async () => {
    await expect(
      service.verifyOtp('+2348012345678', '123456'),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
