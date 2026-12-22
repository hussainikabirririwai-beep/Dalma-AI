import { StructuredLogger } from './structured-logger';

describe('StructuredLogger', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('writes only allowlisted request metadata and protects reserved fields', () => {
    const stdoutWrite = jest
      .spyOn(process.stdout, 'write')
      .mockImplementation(() => true);
    const logger = new StructuredLogger();

    logger.write('info', 'http.request.completed', {
      requestId: '123e4567-e89b-42d3-a456-426614174000',
      method: 'GET',
      path: '/api/v1/users/+2348012345678',
      statusCode: 200,
      durationMs: 12.34,
      message: 'attacker-controlled message',
      level: 'error',
      service: 'attacker-controlled service',
      token: 'secret-token',
      phoneNumber: '+2348012345678',
    });

    const output = String(stdoutWrite.mock.calls[0][0]);
    const record = JSON.parse(output) as Record<string, unknown>;

    expect(record).toMatchObject({
      requestId: '123e4567-e89b-42d3-a456-426614174000',
      method: 'GET',
      path: '/api/v1/users/:id',
      statusCode: 200,
      durationMs: 12.34,
      level: 'info',
      service: 'dalma-api',
      message: 'http.request.completed',
    });
    expect(output).not.toContain('secret-token');
    expect(output).not.toContain('+2348012345678');
    expect(output).not.toContain('attacker-controlled');
  });

  it('does not log arbitrary framework strings or exception messages', () => {
    const stdoutWrite = jest
      .spyOn(process.stdout, 'write')
      .mockImplementation(() => true);
    const stderrWrite = jest
      .spyOn(process.stderr, 'write')
      .mockImplementation(() => true);
    const logger = new StructuredLogger();

    logger.log('User phone number +2348012345678');
    logger.error(new Error('Provider token secret-value'));

    const stdoutRecord = JSON.parse(
      String(stdoutWrite.mock.calls[0][0]),
    ) as Record<string, unknown>;
    const stderrOutput = String(stderrWrite.mock.calls[0][0]);
    const stderrRecord = JSON.parse(stderrOutput) as Record<string, unknown>;

    expect(stdoutRecord.message).toBe('application.event');
    expect(stderrRecord.message).toBe('application.event');
    expect(stdoutWrite.mock.calls[0][0]).not.toContain('+2348012345678');
    expect(stderrOutput).not.toContain('secret-value');
  });

  it('omits invalid or query-bearing path metadata', () => {
    const stdoutWrite = jest
      .spyOn(process.stdout, 'write')
      .mockImplementation(() => true);
    const logger = new StructuredLogger();

    logger.write('info', 'http.request.completed', {
      method: 'GET',
      path: '/api/v1/users?phone=+2348012345678',
      statusCode: 200,
    });

    const record = JSON.parse(
      String(stdoutWrite.mock.calls[0][0]),
    ) as Record<string, unknown>;

    expect(record.path).toBeUndefined();
  });
});
