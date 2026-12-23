import { resolvePrismaDatabaseUrl } from './database.service';

describe('resolvePrismaDatabaseUrl', () => {
  it('returns undefined when database infrastructure is not configured', () => {
    expect(resolvePrismaDatabaseUrl(undefined)).toBeUndefined();
  });

  it('disables prepared statements and limits connections for Supabase transaction pooling', () => {
    const resolved = resolvePrismaDatabaseUrl(
      'postgresql://dalma:test-password@aws-1-ap-south-1.pooler.supabase.com:6543/postgres?sslmode=require',
    );

    const url = new URL(resolved!);
    expect(url.searchParams.get('pgbouncer')).toBe('true');
    expect(url.searchParams.get('connection_limit')).toBe('1');
    expect(url.searchParams.get('sslmode')).toBe('require');
  });

  it('overrides an unsafe prepared-statement setting on transaction pooling', () => {
    const resolved = resolvePrismaDatabaseUrl(
      'postgresql://dalma:test-password@aws-1-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=false&connection_limit=8',
    );

    const url = new URL(resolved!);
    expect(url.searchParams.get('pgbouncer')).toBe('true');
    expect(url.searchParams.get('connection_limit')).toBe('1');
  });

  it('leaves a session-pooler connection unchanged', () => {
    const databaseUrl =
      'postgresql://dalma:test-password@aws-1-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require';

    expect(resolvePrismaDatabaseUrl(databaseUrl)).toBe(databaseUrl);
  });
});
