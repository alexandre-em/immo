import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { createSign } from 'crypto';
import type { VerifiedStoreReceipt } from './store-receipt-verifier.port';

interface AppleTransactionPayload {
  transactionId?: string;
  productId?: string;
  bundleId?: string;
  revocationDate?: number;
}

function base64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function decodeJwsPayload(jws: string): AppleTransactionPayload {
  const parts = jws.split('.');
  if (parts.length !== 3) {
    throw new BadRequestException('Invalid Apple signedTransactionInfo JWS');
  }
  const padded = parts[1].replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return JSON.parse(
    Buffer.from(padded + '='.repeat(padLen), 'base64').toString('utf8'),
  ) as AppleTransactionPayload;
}

@Injectable()
export class AppleReceiptVerifier {
  private buildAppStoreJwt(): string {
    const keyId = process.env.APPLE_IAP_KEY_ID;
    const issuerId = process.env.APPLE_IAP_ISSUER_ID;
    const bundleId = process.env.APPLE_BUNDLE_ID;
    const privateKeyPem = process.env.APPLE_IAP_PRIVATE_KEY?.replace(
      /\\n/g,
      '\n',
    );

    if (!keyId || !issuerId || !bundleId || !privateKeyPem) {
      throw new ServiceUnavailableException(
        'Apple IAP credentials are not configured',
      );
    }

    const now = Math.floor(Date.now() / 1000);
    const header = base64Url(
      JSON.stringify({ alg: 'ES256', kid: keyId, typ: 'JWT' }),
    );
    const payload = base64Url(
      JSON.stringify({
        iss: issuerId,
        iat: now,
        exp: now + 300,
        aud: 'appstoreconnect-v1',
        bid: bundleId,
      }),
    );
    const signingInput = `${header}.${payload}`;
    const signature = createSign('SHA256')
      .update(signingInput)
      .sign({ key: privateKeyPem, dsaEncoding: 'ieee-p1363' });
    return `${signingInput}.${base64Url(signature)}`;
  }

  async verify(transactionId: string): Promise<VerifiedStoreReceipt> {
    const bundleId = process.env.APPLE_BUNDLE_ID;
    const jwt = this.buildAppStoreJwt();
    const baseUrl =
      process.env.APPLE_IAP_SANDBOX === 'true'
        ? 'https://api.storekit-sandbox.itunes.apple.com'
        : 'https://api.storekit.itunes.apple.com';

    const response = await fetch(
      `${baseUrl}/inApps/v1/transactions/${encodeURIComponent(transactionId)}`,
      {
        headers: { Authorization: `Bearer ${jwt}` },
      },
    );

    if (response.status === 401 || response.status === 403) {
      throw new UnauthorizedException('Apple App Store rejected credentials');
    }
    if (!response.ok) {
      throw new BadRequestException(
        `Apple transaction verification failed (${response.status})`,
      );
    }

    const body = (await response.json()) as {
      signedTransactionInfo?: string;
    };
    if (!body.signedTransactionInfo) {
      throw new BadRequestException('Missing signedTransactionInfo from Apple');
    }

    const tx = decodeJwsPayload(body.signedTransactionInfo);
    if (tx.bundleId !== bundleId) {
      throw new BadRequestException('Apple bundleId mismatch');
    }
    if (typeof tx.revocationDate === 'number') {
      throw new BadRequestException('Apple transaction was refunded/revoked');
    }
    if (!tx.transactionId || !tx.productId) {
      throw new BadRequestException('Incomplete Apple transaction payload');
    }

    return {
      transactionId: tx.transactionId,
      productId: tx.productId,
    };
  }
}
