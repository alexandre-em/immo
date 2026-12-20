import { UnauthorizedException } from '@nestjs/common';
import { createSign, generateKeyPairSync } from 'crypto';
import { FakeCreditsRepository } from '../credits/application/fake-credits.repository';
import { GrantCreditsUseCase } from '../credits/application/grant-credits.use-case';
import { AdmobSsvService } from './admob-ssv.service';
import { FakeWebhookLogRepository } from './webhook-log.repository';

describe('AdmobSsvService', () => {
  it('verifies ECDSA signature, grants ad_reward credits idempotently, and stores raw payload log', async () => {
    const { privateKey, publicKey } = generateKeyPairSync('ec', {
      namedCurve: 'prime256v1',
    });
    const publicPem = publicKey
      .export({ type: 'spki', format: 'pem' })
      .toString();

    const content =
      'ad_network=5450213213286189855&ad_unit=1234&reward_amount=1&transaction_id=tx-ssv-1&user_id=u-1';
    const signer = createSign('SHA256');
    signer.update(content);
    signer.end();
    const signature = signer.sign(privateKey).toString('base64url');
    const rawQueryString = `${content}&signature=${signature}&key_id=101`;

    const creditsRepo = new FakeCreditsRepository();
    const webhookLogRepo = new FakeWebhookLogRepository();
    const service = new AdmobSsvService(
      new GrantCreditsUseCase(creditsRepo),
      webhookLogRepo,
    );

    const first = await service.verifyAndGrant(
      {
        userId: 'u-1',
        transactionId: 'tx-ssv-1',
        rewardAmount: '1',
        signature,
        keyId: '101',
        rawQueryString,
      },
      async () => publicPem,
    );
    expect(first).toEqual({ ok: true, balance: 1 });
    expect(webhookLogRepo.entries).toHaveLength(1);
    expect(webhookLogRepo.entries[0]).toMatchObject({
      provider: 'admob_ssv',
      rawPayload: rawQueryString,
      status: 'accepted',
      userId: 'u-1',
      transactionId: 'tx-ssv-1',
    });

    // Replay does not double-grant
    const replay = await service.verifyAndGrant(
      {
        userId: 'u-1',
        transactionId: 'tx-ssv-1',
        rewardAmount: '1',
        signature,
        keyId: '101',
        rawQueryString,
      },
      async () => publicPem,
    );
    expect(replay).toEqual({ ok: true, balance: 1 });
    expect(webhookLogRepo.entries).toHaveLength(2);
  });

  it('rejects invalid signature and logs rejected payload string', async () => {
    const { publicKey } = generateKeyPairSync('ec', {
      namedCurve: 'prime256v1',
    });
    const publicPem = publicKey
      .export({ type: 'spki', format: 'pem' })
      .toString();

    const webhookLogRepo = new FakeWebhookLogRepository();
    const service = new AdmobSsvService(
      new GrantCreditsUseCase(new FakeCreditsRepository()),
      webhookLogRepo,
    );

    const rawQueryString = 'user_id=u-1&signature=YmFkLXNpZw&key_id=101';
    await expect(
      service.verifyAndGrant(
        {
          userId: 'u-1',
          transactionId: 'tx-ssv-2',
          rewardAmount: '1',
          signature: Buffer.from('bad-sig').toString('base64url'),
          keyId: '101',
          rawQueryString,
        },
        async () => publicPem,
      ),
    ).rejects.toThrow(UnauthorizedException);

    expect(webhookLogRepo.entries).toHaveLength(1);
    expect(webhookLogRepo.entries[0]).toMatchObject({
      provider: 'admob_ssv',
      rawPayload: rawQueryString,
      status: 'rejected',
      transactionId: 'tx-ssv-2',
    });
  });
});
