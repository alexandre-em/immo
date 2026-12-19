export type IapPlatform = 'ios' | 'android';

export interface VerifyReceiptInput {
  platform: IapPlatform;
  productId: string;
  transactionId: string;
  purchaseToken?: string;
}

export interface VerifiedStoreReceipt {
  transactionId: string;
  productId: string;
}

export const STORE_RECEIPT_VERIFIER = Symbol('STORE_RECEIPT_VERIFIER');

export interface StoreReceiptVerifierPort {
  verify(input: VerifyReceiptInput): Promise<VerifiedStoreReceipt>;
}
