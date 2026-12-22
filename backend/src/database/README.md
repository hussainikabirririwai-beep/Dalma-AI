# Database module

The global `DatabaseModule` provides `DatabaseService` (Prisma Client) to backend modules.

Before enabling database-backed routes, configure `DATABASE_URL`, generate Prisma Client, and apply reviewed migrations. Do not treat module registration as proof that a database connection is available.
