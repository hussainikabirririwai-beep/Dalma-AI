-- Persist a single cooldown row per phone number. The upsert is atomic,
-- preventing parallel API instances from sending multiple OTPs in one window.
CREATE TABLE public."OtpRequestThrottle" (
  "phoneNumber" text PRIMARY KEY,
  "lastRequestedAt" timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "OtpRequestThrottle_lastRequestedAt_idx"
  ON public."OtpRequestThrottle" ("lastRequestedAt");
ALTER TABLE public."OtpRequestThrottle" ENABLE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE public."OtpRequestThrottle" FROM anon, authenticated;
