import { validateEnvironment } from './env.validation';

describe('validateEnvironment', () => {
  it('applies safe development defaults', () => {
    expect(validateEnvironment({}).PORT).toBe(3000);
    expect(validateEnvironment({}).NODE_ENV).toBe('development');
    expect(validateEnvironment({}).TERMII_OTP_TTL_MINUTES).toBe(5);
    expect(validateEnvironment({}).TERMII_OTP_ATTEMPTS).toBe(3);
    expect(validateEnvironment({}).TERMII_CHANNEL).toBe('generic');
  });

  it('rejects wildcard CORS origins', () => {
    expect(() => validateEnvironment({ CORS_ORIGINS: '*' })).toThrow(
      'CORS_ORIGINS must contain explicit origins and cannot contain *',
    );
  });

  it('rejects malformed ports', () => {
    expect(() => validateEnvironment({ PORT: '70000' })).toThrow(
      'PORT must be an integer between 1 and 65535',
    );
  });

  it('requires Termii settings to be configured together', () => {
    expect(() =>
      validateEnvironment({
        TERMII_BASE_URL: 'https://api.termii.com',
        TERMII_API_KEY: 'example-key',
      }),
    ).toThrow(
      'TERMII_BASE_URL, TERMII_API_KEY and TERMII_SENDER_ID must be configured together',
    );
  });

  it('accepts a complete HTTPS Termii configuration', () => {
    expect(() =>
      validateEnvironment({
        TERMII_BASE_URL: 'https://api.termii.com',
        TERMII_API_KEY: 'example-key',
        TERMII_SENDER_ID: 'DALMA',
      }),
    ).not.toThrow();
  });

  it('rejects a non-PostgreSQL database URL', () => {
    expect(() =>
      validateEnvironment({ DATABASE_URL: 'mysql://localhost/dalma' }),
    ).toThrow('DATABASE_URL must use the postgres or postgresql protocol');
  });

  it('rejects an OTP TTL outside Termii supported limits', () => {
    expect(() =>
      validateEnvironment({ TERMII_OTP_TTL_MINUTES: '61' }),
    ).toThrow('TERMII_OTP_TTL_MINUTES must be an integer between 1 and 60');
  });

  it('rejects invalid OTP attempt limits', () => {
    expect(() => validateEnvironment({ TERMII_OTP_ATTEMPTS: '0' })).toThrow(
      'TERMII_OTP_ATTEMPTS must be an integer between 1 and 10',
    );
  });

  it('rejects unsupported Termii channels', () => {
    expect(() => validateEnvironment({ TERMII_CHANNEL: 'whatsapp' })).toThrow(
      'TERMII_CHANNEL must be generic or dnd',
    );
  });
  it('accepts a sufficiently long scheduled-maintenance secret', () => {
    expect(() =>
      validateEnvironment({ CRON_SECRET: 'a'.repeat(32) }),
    ).not.toThrow();
  });

  it('rejects a weak scheduled-maintenance secret', () => {
    expect(() => validateEnvironment({ CRON_SECRET: 'too-short' })).toThrow(
      'CRON_SECRET must contain at least 32 characters when configured',
    );
  });

});
