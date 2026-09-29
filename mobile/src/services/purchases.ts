import { useAppStore } from '../store/useAppStore';

// MOCK implementation — no store products exist yet in Play Console / App
// Store Connect. Real wiring plugs in here once they do:
//   - restorePurchases: Play Billing `queryPurchasesAsync()` / StoreKit
//     `restoreCompletedTransactions()`, reconciled against the "remove ads" SKU.
//   - purchaseRemoveAds: launch the real purchase flow for that SKU (non-consumable).
const MOCK_DELAY_MS = 600;

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function restorePurchases(): Promise<{ adsRemoved: boolean }> {
  await delay(MOCK_DELAY_MS);
  const adsRemoved = useAppStore.getState().adsRemoved;
  useAppStore.getState().setAdsRemoved(adsRemoved);
  return { adsRemoved };
}

export async function purchaseRemoveAds(): Promise<{ adsRemoved: boolean }> {
  await delay(MOCK_DELAY_MS);
  useAppStore.getState().setAdsRemoved(true);
  return { adsRemoved: true };
}

export interface CreditsPack {
  id: string;
  credits: number;
  priceLabel: string;
}

export const CREDITS_PACKS: CreditsPack[] = [
  { id: 'credits_10', credits: 10, priceLabel: '2,99 €' },
  { id: 'credits_30', credits: 30, priceLabel: '7,99 €' },
  { id: 'credits_100', credits: 100, priceLabel: '19,99 €' },
];

// MOCK — credit packs are CONSUMABLE, a fundamentally different case from
// "remove ads" above. A consumable purchase leaves no restorable record on
// the store side once consumed, so the balance can never be trusted from
// local/client state alone (uninstall+reinstall would regenerate free
// credits). The real implementation is server-side: the client sends the
// purchase token/receipt to the backend, the backend verifies it via the
// Google Play Developer API / Apple App Store Server API and credits a
// server-held ledger tied to the user's account — this local mock (adding
// straight to the Zustand store) is a stand-in for that ledger write and
// must not be mistaken for a production-safe pattern.
export async function purchaseCreditsPack(
  packId: string,
): Promise<{ credits: number }> {
  const pack = CREDITS_PACKS.find(p => p.id === packId);
  if (!pack) {
    throw new Error(`Unknown credits pack: ${packId}`);
  }
  await delay(MOCK_DELAY_MS);
  useAppStore.getState().addCredits(pack.credits);
  return { credits: useAppStore.getState().credits };
}
