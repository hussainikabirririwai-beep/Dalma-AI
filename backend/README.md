# DALMA Backend

NestJS + TypeScript API foundation for DALMA.

## Requirements

- Node.js 20 or newer
- npm 10 or newer

## Local setup

1. Copy `.env.example` to `.env`.
2. Review the port, API prefix and CORS origins.
3. Install dependencies with `npm install`.
4. Start the development server with `npm run start:dev`.

The API health endpoint is:

`GET http://localhost:3000/api/v1/health`

Expected response:

```json
{
  "status": "ok",
  "service": "dalma-backend"
}
```

## Security foundation

- Helmet security headers
- Explicit CORS allow-list
- Global request validation and rejection of unknown fields
- Global rate limiting
- Environment-based configuration

Database, authentication, AI provider integrations and credit accounting are intentionally not marked complete. They will be implemented and verified in their own steps. Never commit a real `.env` file or provider credentials.
