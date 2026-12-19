import { BadRequestException } from '@nestjs/common';
import { GrantCreditsUseCase } from '../credits/application/grant-credits.use-case';
import { FakeCreditsRepository } from '../credits/application/fake-credits.repository';
import { FakeEntitlementsRepository } from '../entitlements/application/fake-entitlements.repository';
import { GrantEntitlementUseCase } from '../entitlements/application/grant-entitlement.use-case';
import type { StoreReceiptVerifierPort } from './store-receipt-verifier.port';
import { VerifyIapPurchaseUseCase } from './verify-iap-purchase.use-case';

describe('VerifyIapPurchaseUseCase', () => {
  it('grants credits idempotently when Apple/Google receipt is valid', async () => {
    const creditsRepo = new FakeCreditsRepository();
    const entitlementsRepo = new FakeEntitlementsRepository();
    const verifier: StoreReceiptVerifierPort = {
      verify: jest.fn(async () => ({
        transactionId: 'tx-100',
        productId: 'credits_10',
      })),
    };

    const useCase = new VerifyIapPurchaseUseCase(
      verifier,
      new GrantCreditsUseCase(creditsRepo),
      new GrantEntitlementUseCase(entitlementsRepo),
    );

    const first = await useCase.execute({
      userId: 'user-1',
      platform: 'ios',
      productId: 'credits_10',
      transactionId: 'tx-100',
    });
    expect(first).toEqual({
      userId: 'user-1',
      productId: 'credits_10',
      balance: 10,
    });

    const replay = await useCase.execute({
      userId: 'user-1',
      platform: 'ios',
      productId: 'credits_10',
      transactionId: 'tx-100',
    });
    expect(replay).toEqual({
      userId: 'user-1',
      productId: 'credits_10',
      balance: 10,
    });
  });

  it('grants ads_removed entitlement when verified', async () => {
    const creditsRepo = new FakeCreditsRepository();
    const entitlementsRepo = new FakeEntitlementsRepository();
    const verifier: StoreReceiptVerifierPort = {
      verify: jest.fn(async () => ({
        transactionId: 'GPA.1234',
        productId: 'ads_removed',
      })),
    };

    const useCase = new VerifyIapPurchaseUseCase(
      verifier,
      new GrantCreditsUseCase(creditsRepo),
      new GrantEntitlementUseCase(entitlementsRepo),
    );

    const res = await useCase.execute({
      userId: 'user-2',
      platform: 'android',
      productId: 'ads_removed',
      transactionId: 'GPA.1234',
      purchaseToken: 'tok-abc',
    });
    expect(res).toEqual({
      userId: 'user-2',
      productId: 'ads_removed',
      types: ['ads_removed'],
    });
  });

  it('rejects unknown productId or mismatched store productId', async () => {
    const creditsRepo = new FakeCreditsRepository();
    const entitlementsRepo = new FakeEntitlementsRepository();
    const verifier: StoreReceiptVerifierPort = {
      verify: jest.fn(async () => ({
        transactionId: 'tx-1',
        productId: 'credits_3',
      })),
    };

    const useCase = new VerifyIapPurchaseUseCase(
      verifier,
      new GrantCreditsUseCase(creditsRepo),
      new GrantEntitlementUseCase(entitlementsRepo),
    );

    await expect(
      useCase.execute({
        userId: 'u1',
        platform: 'ios',
        productId: 'hacked_pack',
        transactionId: 'tx-1',
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      useCase.execute({
        userId: 'u1',
        platform: 'ios',
        productId: 'credits_25',
        transactionId: 'tx-1',
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
