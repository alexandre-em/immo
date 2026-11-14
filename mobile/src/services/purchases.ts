import { useAppStore } from '../store/useAppStore';
import { grantCredits } from './api/credits';
import { getEntitlements, grantEntitlement } from './api/entitlements';

// MOCK implementation — no store products exist yet in Play Console / App
// Store Connect. Real wiring plugs in here once they do:
//   - restorePurchases: Play Billing `queryPurchasesAsync()` / StoreKit
//     `restoreCompletedTransactions()`, reconciled against the "remove ads" SKU.
//   - purchaseRemoveAds: launch the real purchase flow for that SKU (non-consumable).
//   - watchRewardedAd: load and show a real rewarded-video ad (e.g. AdMob's
//     RewardedAd), only granting the view once its own reward callback fires.
const MOCK_DELAY_MS = 600;

// A single rewarded view's ad revenue doesn't reliably cover one AI
// generation's compute cost, so this is intentionally sub-1-credit-per-view
// rather than a naive 1:1. Placeholder math (no real ad network or AI model
// wired yet): ~€0.004/view conservative rewarded-video eCPM vs ~€0.010/credit
// worst-case AI cost — 1:1 could run at a loss, 1 credit per 3 views keeps
// margin even in that worst case. Recompute once real eCPM/model-cost numbers
// exist instead of assuming this ratio still holds.
export const AD_VIEWS_PER_CREDIT = 3;

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// "remove ads" is a non-consumable entitlement (own it forever), tracked by
// back/'s entitlements module — a different concern from the credits ledger
// above: no spendable balance, just "does this user have it or not". Restore
// asks the backend what this user (device id) has been granted rather than
// trusting whatever the local flag already says, which is the whole point of
// a restore button — recovering state the app doesn't currently have.
export async function restorePurchases(): Promise<{ adsRemoved: boolean }> {
  await delay(MOCK_DELAY_MS);

  try {
    const { types } = await getEntitlements();
    useAppStore.getState().setAdsRemoved(types.includes('ads_removed'));
  } catch {
    // Offline or backend unreachable — nothing to restore right now, leave
    // the local flag as it is rather than pretending restore succeeded.
  }

  return { adsRemoved: useAppStore.getState().adsRemoved };
}

// Same optimistic-then-reconcile shape as purchaseCreditsPack below: the
// mock IAP already "succeeded" from the user's point of view, so the local
// flag flips immediately (works offline); the backend grant call is best
// effort on top of that, not a gate the UI waits on. Unlike credits, there's
// no ledger to reconcile a *value* against — grant is idempotent, so a
// failed call here just means the next restore (or a retried grant) catches
// the backend up later.
export async function purchaseRemoveAds(): Promise<{ adsRemoved: boolean }> {
  await delay(MOCK_DELAY_MS);
  useAppStore.getState().setAdsRemoved(true);

  try {
    await grantEntitlement('ads_removed');
  } catch {
    // Offline or backend rejection — the local purchase stands regardless.
  }

  return { adsRemoved: true };
}

// Same optimistic-then-reconcile shape as purchaseCreditsPack below, but the
// "purchase" here is watching a video, not paying — the mock still stands in
// for a real rewarded-ad SDK callback, and the grant call is still the same
// unauthenticated stand-in as the rest of this file until real receipt/reward
// verification exists.
export async function watchRewardedAd(): Promise<{
  credits: number;
  progress: number;
}> {
  await delay(MOCK_DELAY_MS);

  const nextProgress =
    (useAppStore.getState().adRewardProgress + 1) % AD_VIEWS_PER_CREDIT;
  const earnedCredit = nextProgress === 0;
  useAppStore.getState().setAdRewardProgress(nextProgress);

  if (earnedCredit) {
    useAppStore.getState().addCredits(1);
    try {
      const { balance } = await grantCredits({
        amount: 1,
        reason: 'ad_reward',
      });
      useAppStore.getState().setCredits(balance);
    } catch {
      // Offline or backend rejection — keep the optimistic local balance.
    }
  }

  return {
    credits: useAppStore.getState().credits,
    progress: useAppStore.getState().adRewardProgress,
  };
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
