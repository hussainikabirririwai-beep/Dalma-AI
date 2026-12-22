import { Matches } from 'class-validator';

export class VerifyOtpDto {
  @Matches(/^\+[1-9]\d{7,14}$/, {
    message: 'phoneNumber must be a valid E.164 phone number.',
  })
  phoneNumber!: string;

  @Matches(/^\d{6}$/, {
    message: 'code must contain exactly 6 digits.',
  })
  code!: string;
}
