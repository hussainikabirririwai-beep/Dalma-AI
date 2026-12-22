-- Match Prisma DateTime's PostgreSQL timestamp(3) mapping.
-- JavaScript Date values have millisecond precision; the throttle column
-- should use the same precision as the other DALMA timestamp columns.
ALTER TABLE public."OtpRequestThrottle"
  ALTER COLUMN "lastRequestedAt"
  TYPE timestamp(3) without time zone
  USING "lastRequestedAt"::timestamp(3);
