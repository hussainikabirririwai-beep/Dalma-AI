import { ConfigService } from '@nestjs/config';
import { ServiceUnavailableException } from '@nestjs/common';
import { TermiiOtpProvider } from './termii-otp.provider';

describe('TermiiOtpProvider', () => {
  const config = {
    get: jest.fn((key: string) => {
      const values: Record<string, string> = {
        TERMII_API_KEY: 'test-api-key',
        TERMII_SENDER_ID: 'DALMA',
        TERMII_CHANNEL: 'dnd',
        TERMII_BASE_URL: 'https://api.example.termii.com',
      };
      return values[key];
    }),
  };

  let provider: TermiiOtpProvider;
  let fetchMock: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    provider = new TermiiOtpProvider(config as unknown as ConfigService);
    fetchMock = jest.spyOn(global, 'fetch');
  });

  afterEach(() => {
    fetchMock.mockRestore();
  });

  it('sends a numeric OTP using the documented Termii contract', async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ pinId: 'pin-123', status: '200' }), {
        status: 200,
      }),
    );

    await expect(provider.sendOtp('+2348012345678', 5, 3)).resolves.toEqual({
      pinId: 'pin-123',
    });

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe('https://api.example.termii.com/api/sms/otp/send');
    expect(JSON.parse(init.body as string)).toMatchObject({
      api_key: 'test-api-key',
      message_type: 'NUMERIC',
      pin_type: 'NUMERIC',
      to: '2348012345678',
      from: 'DALMA',
      channel: 'dnd',
      pin_attempts: 3,
      pin_time_to_live: 5,
      pin_length: 6,
    });
  });

  it('verifies a PIN using the documented Termii verify contract', async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ verified: 'True' }), { status: 200 }),
    );

    await expect(provider.verifyOtp('pin-123', '123456')).resolves.toBe(true);

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe('https://api.example.termii.com/api/sms/otp/verify');
    expect(JSON.parse(init.body as string)).toEqual({
      api_key: 'test-api-key',
      pin_id: 'pin-123',
      pin: '123456',
    });
  });

  it('does not expose provider response details when the provider rejects a request', async () => {
    fetchMock.mockResolvedValue(
      new Response('sensitive provider diagnostic', { status: 500 }),
    );

    await expect(provider.verifyOtp('pin-123', '123456')).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
