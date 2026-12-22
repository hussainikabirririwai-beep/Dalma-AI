import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import { StructuredLogger } from '../logging/structured-logger';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  constructor(private readonly logger: StructuredLogger) {}

  use(request: Request, response: Response, next: NextFunction): void {
    // Always generate a trusted server-side identifier; never trust a client-supplied ID.
    const requestId = randomUUID();
    const startedAt = process.hrtime.bigint();
    response.setHeader('x-request-id', requestId);

    response.once('finish', () => {
      const durationMs =
        Number(process.hrtime.bigint() - startedAt) / 1_000_000;
      // Do not log query strings or raw identifiers embedded in URL paths.
      const safePath = request.path
        .replace(/\/[0-9a-f-]{16,}/gi, '/:id')
        .replace(/\/\d+(?=\/|$)/g, '/:id');

      this.logger.write('info', 'http.request.completed', {
        requestId,
        method: request.method,
        path: safePath,
        statusCode: response.statusCode,
        durationMs: Math.round(durationMs * 100) / 100,
      });
    });

    next();
  }
}
