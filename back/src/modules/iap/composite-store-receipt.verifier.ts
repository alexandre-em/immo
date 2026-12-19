import { Injectable } from '@nestjs/common';
import { AppleReceiptVerifier } from './apple-receipt.verifier';
import { GooglePlayVerifier } from './google-play.verifier';
import type {
  StoreReceiptVerifierPort,
  VerifiedStoreReceipt,
  VerifyReceiptInput,
} from './store-receipt-verifier.port';

@Injectable()
export class CompositeStoreReceiptVerifier implements StoreReceiptVerifierPort {
  constructor(
    private readonly appleVerifier: AppleReceiptVerifier,
    private readonly googleVerifier: GooglePlayVerifier,
  ) {}

  verify(input: VerifyReceiptInput): Promise<VerifiedStoreReceipt> {
    if (input.platform === 'ios') {
      return this.appleVerifier.verify(input.transactionId);
    }
    return this.googleVerifier.verify(input.productId, input.purchaseToken);
  }
}
