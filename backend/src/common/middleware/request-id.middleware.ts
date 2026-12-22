import { randomUUID } from 'node:crypto';
import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(_request: Request, response: Response, next: NextFunction): void {
    // Always generate a trusted server-side identifier; never trust a client-supplied ID.
    response.setHeader('x-request-id', randomUUID());
    next();
  }
}
