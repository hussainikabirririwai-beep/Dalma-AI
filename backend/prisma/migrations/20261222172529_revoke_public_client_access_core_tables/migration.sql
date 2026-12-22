-- DALMA mobile clients must access application data only through NestJS.
-- RLS remains enabled as defense in depth. Until an independently reviewed
-- user-JWT ownership model exists, public client roles receive no table access.
REVOKE ALL PRIVILEGES ON TABLE
  public."User",
  public."Account",
  public."Project",
  public."Character",
  public."OtpChallenge"
FROM anon, authenticated;

-- Prevent future objects created by the application schema owner from being
-- exposed to public client roles by default.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL PRIVILEGES ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL PRIVILEGES ON SEQUENCES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE EXECUTE ON FUNCTIONS FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
