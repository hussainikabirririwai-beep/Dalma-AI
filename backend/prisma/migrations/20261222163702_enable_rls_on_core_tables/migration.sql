-- Enable row-level security on DALMA's core application tables.
-- No client-facing policies are intentionally created yet.
-- Until ownership-aware policies are reviewed, anon/authenticated clients
-- receive no direct table access; the NestJS backend remains the trusted
-- authorization boundary and must keep database credentials server-side.
ALTER TABLE public."User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Project" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Character" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."OtpChallenge" ENABLE ROW LEVEL SECURITY;
