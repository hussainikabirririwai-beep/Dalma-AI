import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface TermiiSendResponse {
  pinId?: string;
  pin_id?: string;
  status?: string;
}

interface TermiiVerifyResponse {
  verified?: string | boolean;
}

@Injectable()
export class TermiiOtpProvider {
  constructor(private readonly config: ConfigService) {}

  async sendOtp(
    phoneNumber: string,
    ttlMinutes: number,
    attempts: number,
  ): Promise<{ pinId: string }> {
    const apiKey = this.config.get<string>('TERMII_API_KEY');
    const senderId = this.config.get<string>('TERMII_SENDER_ID');
    const channel = this.config.get<string>('TERMII_CHANNEL') ?? 'generic';
    const baseUrl = this.getBaseUrl();

    if (!apiKey || !senderId) {
      throw new ServiceUnavailableException('OTP provider is not configured.');
    }

    const nationalNumber = phoneNumber.replace(/^\+/, '');
    const pinPlaceholder = '< 000000 >';
    const response = await this.post<TermiiSendResponse>(
      new URL('/api/sms/otp/send', baseUrl),
      {
        api_key: apiKey,
        message_type: 'NUMERIC',
        pin_type: 'NUMERIC',
        to: nationalNumber,
        from: senderId,
        channel,
        pin_attempts: attempts,
        pin_time_to_live: ttlMinutes,
        pin_length: 6,
        pin_placeholder: pinPlaceholder,
        message_text: `Your DALMA verification code is ${pinPlaceholder}. It expires in ${ttlMinutes} minutes.`,
      },
    );

    const pinId = response.pinId ?? response.pin_id;
    if (!pinId || (response.status && response.status !== '200')) {
      throw new ServiceUnavailableException('OTP delivery could not be confirmed.');
    }

    return { pinId };
  }

  async verifyOtp(pinId: string, code: string): Promise<boolean> {
    const apiKey = this.config.get<string>('TERMII_API_KEY');
    const baseUrl = this.getBaseUrl();
    if (!apiKey) {
      throw new ServiceUnavailableException('OTP provider is not configured.');
    }

    const response = await this.post<TermiiVerifyResponse>(
      new URL('/api/sms/otp/verify', baseUrl),
      { api_key: apiKey, pin_id: pinId, pin: code },
    );

    return response.verified === true || response.verified === 'True';
  }

  private getBaseUrl(): URL {
    const configured = this.config.get<string>('TERMII_BASE_URL');
    if (!configured) {
      throw new ServiceUnavailableException('OTP provider is not configured.');
    }

    const url = new URL(configured);
    if (url.protocol !== 'https:') {
      throw new ServiceUnavailableException('OTP provider URL must use HTTPS.');
    }
    return url;
  }

  private async post<T>(url: URL, payload: Record<string, string | number>) {
    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10_000),
      });
    } catch {
      throw new ServiceUnavailableException('OTP provider could not be reached.');
    }

    if (!response.ok) {
      throw new ServiceUnavailableException('OTP provider rejected the request.');
    }

    try {
      return (await response.json()) as T;
    } catch {
      throw new ServiceUnavailableException('OTP provider returned an invalid response.');
    }
  }
}
