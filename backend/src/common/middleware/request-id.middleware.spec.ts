import { RequestIdMiddleware } from './request-id.middleware';

describe('RequestIdMiddleware', () => {
  it('sets a server-generated request ID and continues', () => {
    const middleware = new RequestIdMiddleware();
    const response = { setHeader: jest.fn() };
    const next = jest.fn();

    middleware.use({} as never, response as never, next);

    expect(response.setHeader).toHaveBeenCalledWith(
      'x-request-id',
      expect.stringMatching(/^[0-9a-f-]{36}$/),
    );
    expect(next).toHaveBeenCalledTimes(1);
  });
});
