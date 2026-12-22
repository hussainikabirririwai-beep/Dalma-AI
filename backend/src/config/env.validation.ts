const OPTIONAL_URLS = ['DATABASE_URL', 'REDIS_URL'] as const;
const TERMII_KEYS = ['TERMII_BASE_URL', 'TERMII_API_KEY', 'TERMII_SENDER_ID'] as const;

export function validateEnvironment(
  raw: Record<string, unknown>,
): Record<string, unknown> {
  const config = { ...raw };
  const nodeEnv = String(config.NODE_ENV ?? 'development');
  if (!['development', 'test', 'production'].includes(nodeEnv)) {
    throw new Error('NODE_ENV must be development, test, or production');
  }
  config.NODE_ENV = nodeEnv;

  const port = Number(config.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }
  config.PORT = port;

  const apiPrefix = String(config.API_PREFIX ?? 'api/v1').trim();
  if (!apiPrefix || apiPrefix.startsWith('/') || apiPrefix.endsWith('/')) {
    throw new Error('API_PREFIX must be a non-empty path without leading or trailing slashes');
  }
  config.API_PREFIX = apiPrefix;

  const origins = String(config.CORS_ORIGINS ?? 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (origins.length === 0 || origins.includes('*')) {
    throw new Error('CORS_ORIGINS must contain explicit origins and cannot contain *');
  }
  for (const origin of origins) {
    let parsed: URL;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error('Every CORS_ORIGINS entry must be a valid URL origin');
    }
    if (parsed.origin !== origin || !['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error('CORS_ORIGINS entries must be exact HTTP or HTTPS origins');
    }
  }
  config.CORS_ORIGINS = origins.join(',');

  for (const key of OPTIONAL_URLS) {
    const value = String(config[key] ?? '').trim();
    if (!value) {
      config[key] = '';
      continue;
    }
    let parsed: URL;
    try {
      parsed = new URL(value);
    } catch {
      throw new Error(`${key} must be a valid URL when configured`);
    }
    if (key === 'DATABASE_URL' && !['postgres:', 'postgresql:'].includes(parsed.protocol)) {
      throw new Error('DATABASE_URL must use the postgres or postgresql protocol');
    }
    if (key === 'REDIS_URL' && !['redis:', 'rediss:'].includes(parsed.protocol)) {
      throw new Error('REDIS_URL must use the redis or rediss protocol');
    }
  }

  const termiiValues = TERMII_KEYS.map((key) => String(config[key] ?? '').trim());
  const configuredTermiiCount = termiiValues.filter(Boolean).length;
  if (configuredTermiiCount !== 0 && configuredTermiiCount !== TERMII_KEYS.length) {
    throw new Error('TERMII_BASE_URL, TERMII_API_KEY and TERMII_SENDER_ID must be configured together');
  }
  if (termiiValues[0]) {
    const baseUrl = new URL(termiiValues[0]);
    if (baseUrl.protocol !== 'https:') {
      throw new Error('TERMII_BASE_URL must use HTTPS');
    }
  }

  config.CORS_ORIGINS = origins.join(',');
  return config;
}
