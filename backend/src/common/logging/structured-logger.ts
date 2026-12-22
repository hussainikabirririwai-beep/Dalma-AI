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

  log(message: unknown, ...optionalParams: unknown[]): void {
    this.write('info', this.safeMessage(message), this.context(optionalParams));
  }

  error(message: unknown, ...optionalParams: unknown[]): void {
    this.write('error', this.safeMessage(message), this.context(optionalParams));
  }

  warn(message: unknown, ...optionalParams: unknown[]): void {
    this.write('warn', this.safeMessage(message), this.context(optionalParams));
  }

  debug(message: unknown, ...optionalParams: unknown[]): void {
    this.write('debug', this.safeMessage(message), this.context(optionalParams));
  }

  verbose(message: unknown, ...optionalParams: unknown[]): void {
    this.write('verbose', this.safeMessage(message), this.context(optionalParams));
  }

  fatal(message: unknown, ...optionalParams: unknown[]): void {
    this.write('fatal', this.safeMessage(message), this.context(optionalParams));
  }

  private safeMessage(message: unknown): string {
    if (message instanceof Error) return message.name;
    if (typeof message === 'string') return message;
    return 'Application event';
  }

  private context(params: unknown[]): Record<string, unknown> {
    const context = params.find((value) => typeof value === 'string');
    return typeof context === 'string' ? { context } : {};
  }
}
