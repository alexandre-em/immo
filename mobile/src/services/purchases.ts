import { useAppStore } from '../store/useAppStore';
import { grantCredits } from './api/credits';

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

// MOCK IAP — credit packs are CONSUMABLE, a fundamentally different case
// from "remove ads" above. A consumable purchase leaves no restorable record
// on the store side once consumed, so the balance can never be trusted from
// local/client state alone (uninstall+reinstall would regenerate free
// credits). The real implementation is server-side: the client sends the
// purchase token/receipt to the backend, the backend verifies it via the
// Google Play Developer API / Apple App Store Server API before crediting
// its ledger — that receipt-verification step doesn't exist yet (see
// back/'s credits module), so this still calls the backend's open
// `POST /credits/grant` directly once the mock IAP "succeeds", which is a
// stand-in for that verified flow, not a production-safe pattern on its own.
//
// The local balance is bumped immediately (works offline, matches this
// app's local-first UI), then reconciled against the backend's authoritative
// count once the grant call resolves. If that call fails (offline, or the
// backend rejects it), the optimistic local bump stands rather than being
// rolled back — this mock's "purchase" already succeeded from the user's
// point of view, so undoing it would be a worse experience than a balance
// that's briefly out of sync with the backend. No retry queue for this
// (unlike properties) — a genuinely failed grant needs a real reconciliation
// story once purchases are real, not a naive infinite retry of a raw amount.
export async function purchaseCreditsPack(
  packId: string,
): Promise<{ credits: number }> {
  const pack = CREDITS_PACKS.find(p => p.id === packId);
  if (!pack) {
    throw new Error(`Unknown credits pack: ${packId}`);
  }
  await delay(MOCK_DELAY_MS);
  useAppStore.getState().addCredits(pack.credits);

  try {
    const { balance } = await grantCredits({
      amount: pack.credits,
      referenceId: packId,
      reason: 'purchase',
    });
    useAppStore.getState().setCredits(balance);
  } catch {
    // Offline or backend rejection — keep the optimistic local balance.
  }

  return { credits: useAppStore.getState().credits };
}
