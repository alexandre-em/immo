import { apiClient } from './client';

export type EntitlementType = 'ads_removed';

export interface EntitlementsResponse {
  userId: string;
  types: EntitlementType[];
}

export function getEntitlements(): Promise<EntitlementsResponse> {
  return apiClient.get<EntitlementsResponse>('/entitlements');
}

export function grantEntitlement(
  type: EntitlementType,
): Promise<EntitlementsResponse> {
  return apiClient.post<EntitlementsResponse>('/entitlements/grant', {
    type,
  });
}
