import { HEADERS_METADATA } from '@nestjs/common/constants';
import { AuthController } from './auth.controller';

describe('AuthController security headers', () => {
  it.each(['requestOtp', 'verifyOtp'])(
    'marks %s responses as non-cacheable',
    (method) => {
      const headers = Reflect.getMetadata(
        HEADERS_METADATA,
        AuthController.prototype[method as keyof AuthController],
      ) as Array<{ name: string; value: string }>;

      expect(headers).toContainEqual({
        name: 'Cache-Control',
        value: 'no-store',
      });
    },
  );
});
