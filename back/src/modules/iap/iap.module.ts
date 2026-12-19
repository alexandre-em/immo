import { Module } from '@nestjs/common';
import { CreditsModule } from '../credits/credits.module';
import { EntitlementsModule } from '../entitlements/entitlements.module';
import { AppleReceiptVerifier } from './apple-receipt.verifier';
import { CompositeStoreReceiptVerifier } from './composite-store-receipt.verifier';
import { GooglePlayVerifier } from './google-play.verifier';
import { IapController } from './iap.controller';
import { STORE_RECEIPT_VERIFIER } from './store-receipt-verifier.port';
import { VerifyIapPurchaseUseCase } from './verify-iap-purchase.use-case';

@Module({
  imports: [CreditsModule, EntitlementsModule],
  controllers: [IapController],
  providers: [
    AppleReceiptVerifier,
    GooglePlayVerifier,
    {
      provide: STORE_RECEIPT_VERIFIER,
      useClass: CompositeStoreReceiptVerifier,
    },
    VerifyIapPurchaseUseCase,
  ],
})
export class IapModule {}
