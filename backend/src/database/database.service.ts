import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

export function resolvePrismaDatabaseUrl(databaseUrl?: string): string | undefined {
  if (!databaseUrl) {
    return undefined;
  }

  const url = new URL(databaseUrl);

  // Supabase's shared transaction pooler (6543) does not support Prisma's
  // named prepared statements. Keep the pool small for serverless instances.
  if (url.port === '6543') {
    url.searchParams.set('pgbouncer', 'true');
    url.searchParams.set('connection_limit', '1');
  }

  return url.toString();
}

@Injectable()
export class DatabaseService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const databaseUrl = resolvePrismaDatabaseUrl(process.env.DATABASE_URL);
    super(
      databaseUrl
        ? {
            datasources: {
              db: { url: databaseUrl },
            },
          }
        : {},
    );
  }

  async onModuleInit(): Promise<void> {
    // Keep non-database routes (such as health) bootable before infrastructure is provisioned.
    if (process.env.DATABASE_URL) {
      await this.$connect();
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
