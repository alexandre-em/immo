export type PropertyKind = 'apartment' | 'house';
export type TransactionType = 'buy' | 'rent';
export type PropertyStatus =
  | 'to_visit'
  | 'visited'
  | 'negotiating'
  | 'abandoned';

export type DocumentCategory = 'condo' | 'tax' | 'energy';
export type DocumentStatus = 'received' | 'requested' | 'missing';

export interface DocumentItem {
  id: string;
  category: DocumentCategory;
  label: string;
  status: DocumentStatus;
  localFileUri?: string;
}

export type AmenityType = 'shop' | 'school' | 'townhall' | 'gym' | 'transit';

export interface Amenity {
  type: AmenityType;
  label: string;
  walkMinutes: number;
}

export type TagSentiment = 'positive' | 'negative';

export interface Tag {
  id: string;
  /** Set once this tag's own add-tag mutation has synced — see
   * src/sync/processQueue.ts. Removing a tag that has no serverId yet just
   * cancels its still-queued add, rather than queuing a remove for
   * something the backend never learned about. */
  serverId?: string;
  label: string;
  sentiment: TagSentiment;
}

export type DpeGrade = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

// 'synced': backend matches local state. 'pending': local changes exist that
// haven't reached the backend yet (offline, or just not drained yet — not an
// error). 'error': the backend explicitly rejected a mutation (e.g. invalid
// data); won't auto-retry, needs the user's attention.
export type SyncStatus = 'synced' | 'pending' | 'error';

export interface Property {
  id: string;
  /** Set once this property's own `create` mutation has synced. Every other
   * mutation (update/soft-delete/document/photo) targets this, and won't
   * sync until it exists — see src/sync/processQueue.ts. */
  serverId?: string;
  syncStatus: SyncStatus;
  syncError?: string;
  address: string;
  kind: PropertyKind;
  transaction: TransactionType;
  price: number;
  surface: number;
  rooms: number;
  floor?: number;
  chargesMonthly?: number;
  dpe?: DpeGrade;
  contact?: string;
  status: PropertyStatus;
  manualRank: number;
  documents: DocumentItem[];
  amenities: Amenity[];
  photos: string[];
  notes: string;
  tags: Tag[];
  createdAt: number;
}
