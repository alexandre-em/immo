import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { GrantCreditsUseCase } from '../credits/application/grant-credits.use-case';
import { GrantEntitlementUseCase } from '../entitlements/application/grant-entitlement.use-case';
import { IAP_CATALOG } from './iap-catalog';
import {
  STORE_RECEIPT_VERIFIER,
  type IapPlatform,
  type StoreReceiptVerifierPort,
} from './store-receipt-verifier.port';

export interface VerifyIapPurchaseInput {
  userId: string;
  platform: IapPlatform;
  productId: string;
  transactionId: string;
  purchaseToken?: string;
}

@Injectable()
export class VerifyIapPurchaseUseCase {
  constructor(
    @Inject(STORE_RECEIPT_VERIFIER)
    private readonly verifier: StoreReceiptVerifierPort,
    private readonly grantCredits: GrantCreditsUseCase,
    private readonly grantEntitlement: GrantEntitlementUseCase,
  ) {}

  async execute(input: VerifyIapPurchaseInput) {
    const catalogItem = IAP_CATALOG[input.productId];
    if (!catalogItem) {
      throw new BadRequestException(`Unknown productId: ${input.productId}`);
    }

    const verified = await this.verifier.verify({
      platform: input.platform,
      productId: input.productId,
      transactionId: input.transactionId,
      purchaseToken: input.purchaseToken,
    });

    if (verified.productId !== input.productId) {
      throw new BadRequestException('Verified productId does not match');
    }

    if (catalogItem.kind === 'credits') {
      const result = await this.grantCredits.execute({
        userId: input.userId,
        amount: catalogItem.amount,
        referenceId: `iap:${input.platform}:${verified.transactionId}`,
        reason: 'purchase',
      });
      if (!result.ok) {
        throw new BadRequestException(result.error.message);
      }
      return {
        userId: input.userId,
        productId: input.productId,
        balance: result.value.balance,
      };
    }

    const entitlementResult = await this.grantEntitlement.execute({
      userId: input.userId,
      type: catalogItem.entitlement,
    });
    if (!entitlementResult.ok) {
      throw new BadRequestException(entitlementResult.error.message);
    }
    return {
      userId: input.userId,
      productId: input.productId,
      types: entitlementResult.value.grantedTypes,
    };
  }
}
