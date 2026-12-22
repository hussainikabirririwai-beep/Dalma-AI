import { validateEnvironment } from './env.validation';

describe('validateEnvironment', () => {
  it('applies safe development defaults', () => {
    expect(validateEnvironment({}).PORT).toBe(3000);
    expect(validateEnvironment({}).NODE_ENV).toBe('development');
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
});
