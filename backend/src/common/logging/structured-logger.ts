import { Injectable, LoggerService } from '@nestjs/common';

type LogLevel = 'log' | 'error' | 'warn' | 'debug' | 'verbose' | 'fatal' | 'info';

const HTTP_METHODS = new Set([
  'GET',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'OPTIONS',
  'HEAD',
]);

@Injectable()
export class StructuredLogger implements LoggerService {
  write(
    level: LogLevel,
    message: string,
    metadata: Record<string, unknown> = {},
  ): void {
    const safeMetadata: Record<string, string | number> = {};
    const requestId = metadata.requestId;
    const method = metadata.method;
    const path = metadata.path;
    const statusCode = metadata.statusCode;
    const durationMs = metadata.durationMs;

    if (
      typeof requestId === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        requestId,
      )
    ) {
      safeMetadata.requestId = requestId;
    }
    if (typeof method === 'string' && HTTP_METHODS.has(method)) {
      safeMetadata.method = method;
    }
    if (
      typeof path === 'string' &&
      path.startsWith('/') &&
      !path.includes('?') &&
      path.length <= 200
    ) {
      safeMetadata.path = path
        .replace(/\/[0-9a-f-]{16,}/gi, '/:id')
        .replace(/\/\d+(?=\/|$)/g, '/:id')
        .replace(/\/\+?\d{6,}(?=\/|$)/g, '/:id');
    }
    if (
      typeof statusCode === 'number' &&
      Number.isInteger(statusCode) &&
      statusCode >= 100 &&
      statusCode <= 599
    ) {
      safeMetadata.statusCode = statusCode;
    }
    if (
      typeof durationMs === 'number' &&
      Number.isFinite(durationMs) &&
      durationMs >= 0 &&
      durationMs <= 600_000
    ) {
      safeMetadata.durationMs = durationMs;
    }

    const record = {
      ...safeMetadata,
      timestamp: new Date().toISOString(),
      level: level === 'log' ? 'info' : level,
      service: 'dalma-api',
      message: message === 'http.request.completed' ? message : 'application.event',
    };

    const output = `${JSON.stringify(record)}\n`;
    if (level === 'error' || level === 'fatal') {
      process.stderr.write(output);
      return;
    }
    process.stdout.write(output);
  }

  log(message: unknown): void {
    void message;
    this.write('info', 'application.event');
  }

  error(message: unknown): void {
    void message;
    this.write('error', 'application.event');
  }

  warn(message: unknown): void {
    void message;
    this.write('warn', 'application.event');
  }

  debug(message: unknown): void {
    void message;
    this.write('debug', 'application.event');
  }

  verbose(message: unknown): void {
    void message;
    this.write('verbose', 'application.event');
  }

  fatal(message: unknown): void {
    void message;
    this.write('fatal', 'application.event');
  }
}
