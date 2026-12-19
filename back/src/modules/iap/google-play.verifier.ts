import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { createSign } from 'crypto';
import type { VerifiedStoreReceipt } from './store-receipt-verifier.port';

function base64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

@Injectable()
export class GooglePlayVerifier {
  private async getAccessToken(): Promise<string> {
    const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(
      /\\n/g,
      '\n',
    );
    if (!email || !privateKey) {
      throw new ServiceUnavailableException(
        'Google Play IAP credentials are not configured',
      );
    }

    const now = Math.floor(Date.now() / 1000);
    const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const payload = base64Url(
      JSON.stringify({
        iss: email,
        scope: 'https://www.googleapis.com/auth/androidpublisher',
        aud: 'https://oauth2.googleapis.com/token',
        iat: now,
        exp: now + 3600,
      }),
    );
    const signingInput = `${header}.${payload}`;
    const signature = createSign('RSA-SHA256')
      .update(signingInput)
      .sign(privateKey);
    const assertion = `${signingInput}.${base64Url(signature)}`;

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${encodeURIComponent(assertion)}`,
    });
    if (!tokenRes.ok) {
      throw new ServiceUnavailableException(
        `Google OAuth token exchange failed (${tokenRes.status})`,
      );
    }
    const data = (await tokenRes.json()) as { access_token?: string };
    if (!data.access_token) {
      throw new ServiceUnavailableException('Missing Google access_token');
    }
    return data.access_token;
  }

  async verify(
    productId: string,
    purchaseToken?: string,
  ): Promise<VerifiedStoreReceipt> {
    if (!purchaseToken) {
      throw new BadRequestException(
        'purchaseToken is required for Android IAP verification',
      );
    }
    const packageName = process.env.ANDROID_PACKAGE_NAME;
    if (!packageName) {
      throw new ServiceUnavailableException(
        'ANDROID_PACKAGE_NAME is not configured',
      );
    }

    const accessToken = await this.getAccessToken();
    const url = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(packageName)}/purchases/products/${encodeURIComponent(productId)}/tokens/${encodeURIComponent(purchaseToken)}`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!response.ok) {
      throw new BadRequestException(
        `Google Play verification failed (${response.status})`,
      );
    }

    const data = (await response.json()) as {
      purchaseState?: number;
      orderId?: string;
    };
    if (data.purchaseState !== 0) {
      throw new BadRequestException(
        `Google Play purchase is not completed (state=${String(data.purchaseState)})`,
      );
    }

    return {
      transactionId: data.orderId ?? purchaseToken,
      productId,
    };
  }
}
