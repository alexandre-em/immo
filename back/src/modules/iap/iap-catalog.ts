import type { EntitlementType } from '../entitlements/domain/entitlement.entity';

export type IapCatalogEntry =
  | { kind: 'credits'; amount: number }
  | { kind: 'entitlement'; entitlement: EntitlementType };

export const IAP_CATALOG: Record<string, IapCatalogEntry> = {
  credits_3: { kind: 'credits', amount: 3 },
  credits_10: { kind: 'credits', amount: 10 },
  credits_25: { kind: 'credits', amount: 25 },
  ads_removed: { kind: 'entitlement', entitlement: 'ads_removed' },
};
