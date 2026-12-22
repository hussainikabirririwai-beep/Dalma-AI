import { Injectable, LoggerService } from '@nestjs/common';

type LogLevel = 'log' | 'error' | 'warn' | 'debug' | 'verbose' | 'fatal' | 'info';

@Injectable()
export class StructuredLogger implements LoggerService {
  write(
    level: LogLevel,
    message: string,
    metadata: Record<string, unknown> = {},
  ): void {
    const record = {
      timestamp: new Date().toISOString(),
      level: level === 'log' ? 'info' : level,
      service: 'dalma-api',
      message,
      ...metadata,
    };

    const output = `${JSON.stringify(record)}\n`;
    if (level === 'error' || level === 'fatal') {
      process.stderr.write(output);
      return;
    }
    process.stdout.write(output);
  }

  log(message: unknown, ..._optionalParams: unknown[]): void {
    this.write('info', this.safeMessage(message));
  }

  error(message: unknown, ..._optionalParams: unknown[]): void {
    this.write('error', this.safeMessage(message));
  }

  warn(message: unknown, ..._optionalParams: unknown[]): void {
    this.write('warn', this.safeMessage(message));
  }

  debug(message: unknown, ..._optionalParams: unknown[]): void {
    this.write('debug', this.safeMessage(message));
  }

  verbose(message: unknown, ..._optionalParams: unknown[]): void {
    this.write('verbose', this.safeMessage(message));
  }

  fatal(message: unknown, ..._optionalParams: unknown[]): void {
    this.write('fatal', this.safeMessage(message));
  }

  private safeMessage(message: unknown): string {
    if (message instanceof Error) return message.name;
    if (typeof message === 'string') return message;
    return 'Application event';
  }
}
