import { UnauthorizedException } from '@nestjs/common';
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';

interface JwtPayload {
  sub: string;
  iat: number;
  exp: number;
}

const FALLBACK_DEV_SECRET = randomBytes(32).toString('hex');

function getJwtSecret(): string {
  return process.env.JWT_SECRET || FALLBACK_DEV_SECRET;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLength), 'base64').toString('utf8');
}

export function signAnonymousToken(
  userId: string,
  ttlSeconds = 60 * 60 * 24 * 365,
): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: userId,
      iat: now,
      exp: now + ttlSeconds,
    } satisfies JwtPayload),
  );
  const signingInput = `${header}.${payload}`;
  const signature = createHmac('sha256', getJwtSecret())
    .update(signingInput)
    .digest();
  return `${signingInput}.${base64UrlEncode(signature)}`;
}

export function verifyBearerToken(authHeader?: string): string {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedException('Missing or invalid Authorization header');
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new UnauthorizedException('Malformed JWT');
  }
  const [headerB64, payloadB64, sigB64] = parts;
  const signingInput = `${headerB64}.${payloadB64}`;
  const expectedSig = base64UrlEncode(
    createHmac('sha256', getJwtSecret()).update(signingInput).digest(),
  );

  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !timingSafeEqual(sigBuf, expectedBuf)
  ) {
    throw new UnauthorizedException('Invalid JWT signature');
  }

  let parsed: Partial<JwtPayload>;
  try {
    parsed = JSON.parse(base64UrlDecode(payloadB64)) as Partial<JwtPayload>;
  } catch {
    throw new UnauthorizedException('Invalid JWT payload');
  }

  const now = Math.floor(Date.now() / 1000);
  if (typeof parsed.sub !== 'string' || !parsed.sub) {
    throw new UnauthorizedException('Missing JWT subject');
  }
  if (typeof parsed.exp !== 'number' || parsed.exp <= now) {
    throw new UnauthorizedException('Expired JWT');
  }
  return parsed.sub;
}
