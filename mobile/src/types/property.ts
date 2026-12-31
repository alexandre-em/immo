export type PropertyStatus =
  | 'to_visit'
  | 'visited'
  | 'negotiating'
  | 'abandoned';

export type PropertyKind = 'apartment' | 'house';

export type TransactionType = 'buy' | 'rent';

export type DpeGrade = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

export interface PropertyDocument {
  id: string;
  category: string;
  label: string;
  url?: string;
}

export interface Property {
  id: string;
  title: string;
  address?: string;
  kind?: PropertyKind;
  transaction?: TransactionType;
  postalCode?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  price?: number;
  surface?: number;
  rooms?: number;
  status: PropertyStatus;
  dpe?: DpeGrade;
  tags: string[];
  photos: string[];
  documents: PropertyDocument[];
  notes?: string;
  nextVisitAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePropertyPayload {
  title: string;
  address?: string;
  kind?: PropertyKind;
  transaction?: TransactionType;
  postalCode?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  price?: number;
  surface?: number;
  rooms?: number;
  status?: PropertyStatus;
  dpe?: DpeGrade;
}

export interface UpdatePropertyPayload {
  propertyId: string;
  data: Partial<CreatePropertyPayload> & { notes?: string };
}

export interface UploadDocumentPayload {
  propertyId: string;
  category: string;
  label: string;
  fileUri: string;
  mimeType: string;
  fileName: string;
}

export interface UploadPhotoPayload {
  propertyId: string;
  fileUri: string;
  mimeType: string;
  fileName: string;
}

export interface PropertyTagPayload {
  propertyId: string;
  tag: string;
}

export interface CreditsBalanceResponse {
  userId: string;
  balance: number;
}

export interface AdRewardStatusResponse {
  userId: string;
  progressCount: number;
  targetCount: number;
  lastRewardDate: string | null;
  canClaimToday: boolean;
  balance: number;
}

export interface ClaimAdRewardResponse extends AdRewardStatusResponse {
  grantedCredit: boolean;
  alreadyClaimedToday: boolean;
}

export type CreditGrantReason = 'grant' | 'purchase' | 'ad_reward';

export type EntitlementType = 'ads_removed';

export interface EntitlementsResponse {
  userId: string;
  types: EntitlementType[];
}

export interface GrantCreditsPayload {
  amount: number;
  referenceId: string;
  reason?: CreditGrantReason;
}

export interface VerifyIapPurchasePayload {
  platform: 'ios' | 'android';
  productId: string;
  transactionId: string;
  purchaseToken?: string;
}

export interface VerifyIapPurchaseResponse {
  userId: string;
  productId: string;
  balance?: number;
  types?: EntitlementType[];
}

export interface DebitCreditsPayload {
  amount: number;
  referenceId: string;
}
