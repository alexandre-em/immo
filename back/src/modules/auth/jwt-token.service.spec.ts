import { UnauthorizedException } from '@nestjs/common';
import { signAnonymousToken, verifyBearerToken } from './jwt-token.service';

describe('jwt-token.service', () => {
  it('signs and verifies an anonymous user JWT', () => {
    const token = signAnonymousToken('user-123');
    expect(verifyBearerToken(`Bearer ${token}`)).toBe('user-123');
  });

  it('rejects tampered, expired or missing tokens', () => {
    const token = signAnonymousToken('user-123');
    const tampered = `${token.slice(0, -2)}xx`;
    expect(() => verifyBearerToken(`Bearer ${tampered}`)).toThrow(
      UnauthorizedException,
    );

    const expired = signAnonymousToken('user-123', -10);
    expect(() => verifyBearerToken(`Bearer ${expired}`)).toThrow(
      UnauthorizedException,
    );

    expect(() => verifyBearerToken(undefined)).toThrow(UnauthorizedException);
  });
});
