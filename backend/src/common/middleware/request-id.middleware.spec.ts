import { RequestIdMiddleware } from './request-id.middleware';
import { StructuredLogger } from '../logging/structured-logger';

describe('RequestIdMiddleware', () => {
  it('sets a server-generated request ID and continues', () => {
    const logger = { write: jest.fn() } as unknown as StructuredLogger;
    const middleware = new RequestIdMiddleware(logger);
    const response = {
      setHeader: jest.fn(),
      once: jest.fn(),
      statusCode: 200,
    };
    const next = jest.fn();

    middleware.use(
      { path: '/api/v1/projects/12345678-1234-1234-1234-123456789abc', method: 'GET' } as never,
      response as never,
      next,
    );

    expect(response.setHeader).toHaveBeenCalledWith(
      'x-request-id',
      expect.stringMatching(/^[0-9a-f-]{36}$/),
    );
    expect(response.once).toHaveBeenCalledWith('finish', expect.any(Function));
    expect(next).toHaveBeenCalledTimes(1);

    const finish = response.once.mock.calls[0][1] as () => void;
    finish();

    expect(logger.write).toHaveBeenCalledWith(
      'info',
      'http.request.completed',
      expect.objectContaining({
        method: 'GET',
        path: '/api/v1/projects/:id',
        statusCode: 200,
        requestId: expect.stringMatching(/^[0-9a-f-]{36}$/),
      }),
    );
  });
});
