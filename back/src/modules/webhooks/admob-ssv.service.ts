import {
  BadRequestException,
  Inject,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { createVerify } from 'crypto';
import { GrantCreditsUseCase } from '../credits/application/grant-credits.use-case';
import {
  WEBHOOK_LOG_REPOSITORY,
  type WebhookLogRepository,
} from './webhook-log.repository';

const ADMOB_KEYS_URL =
  'https://www.gstatic.com/admob/reward/verifier-keys.json';

interface AdmobVerifierKeysResponse {
  keys?: Array<{
    keyId?: number;
    pem?: string;
    base64?: string;
  }>;
}

export interface AdmobSsvParams {
  userId?: string;
  transactionId?: string;
  rewardAmount?: string;
  signature?: string;
  keyId?: string;
  rawQueryString: string;
}

export function buildAdmobSsvVerifyContent(rawQueryString: string): string {
  const sigIndex = rawQueryString.indexOf('&signature=');
  if (sigIndex === -1) {
    throw new BadRequestException('Missing signature parameter');
  }
  return rawQueryString.slice(0, sigIndex);
}

@Injectable()
export class AdmobSsvService {
  constructor(
    private readonly grantCredits: GrantCreditsUseCase,
    @Inject(WEBHOOK_LOG_REPOSITORY)
    private readonly webhookLogRepository: WebhookLogRepository,
  ) {}

  private async fetchPublicKeyPem(keyId: number): Promise<string> {
    const response = await fetch(ADMOB_KEYS_URL);
    if (!response.ok) {
      throw new ServiceUnavailableException(
        `Failed to fetch AdMob verifier keys (${response.status})`,
      );
    }
    const data = (await response.json()) as AdmobVerifierKeysResponse;
    const match = data.keys?.find((k) => k.keyId === keyId);
    if (!match?.pem) {
      throw new UnauthorizedException(`Unknown AdMob key_id: ${keyId}`);
    }
    return match.pem;
  }

  async verifyAndGrant(
    params: AdmobSsvParams,
    keyResolver?: (keyId: number) => Promise<string>,
  ): Promise<{ ok: true; balance: number }> {
    const {
      userId,
      transactionId,
      rewardAmount,
      signature,
      keyId,
      rawQueryString,
    } = params;

    try {
      if (!userId || !transactionId || !signature || !keyId) {
        throw new BadRequestException('Missing required AdMob SSV parameters');
      }

      const numericKeyId = Number(keyId);
      if (!Number.isFinite(numericKeyId)) {
        throw new BadRequestException('Invalid AdMob key_id');
      }

      const pem = keyResolver
        ? await keyResolver(numericKeyId)
        : await this.fetchPublicKeyPem(numericKeyId);

      const contentToVerify = buildAdmobSsvVerifyContent(rawQueryString);
      const decodedSig = Buffer.from(
        signature.replace(/-/g, '+').replace(/_/g, '/'),
        'base64',
      );

      const verifier = createVerify('SHA256');
      verifier.update(contentToVerify);
      verifier.end();

      if (!verifier.verify(pem, decodedSig)) {
        throw new UnauthorizedException('Invalid AdMob SSV signature');
      }

      const parsedAmount = rewardAmount ? Number(rewardAmount) : 1;
      const amount =
        Number.isFinite(parsedAmount) && parsedAmount > 0
          ? Math.floor(parsedAmount)
          : 1;

      const result = await this.grantCredits.execute({
        userId,
        amount,
        reason: 'ad_reward',
        referenceId: `admob_ssv:${transactionId}`,
      });
      if (!result.ok) {
        throw new BadRequestException(result.error.message);
      }

      await this.webhookLogRepository.record({
        provider: 'admob_ssv',
        rawPayload: rawQueryString,
        status: 'accepted',
        userId,
        transactionId,
      });

      return { ok: true, balance: result.value.balance };
    } catch (err) {
      await this.webhookLogRepository.record({
        provider: 'admob_ssv',
        rawPayload: rawQueryString,
        status: 'rejected',
        userId,
        transactionId,
        errorMessage: err instanceof Error ? err.message : 'Unknown error',
      });
      throw err;
    }
  }
}
