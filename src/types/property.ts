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
  label: string;
  sentiment: TagSentiment;
}

export type DpeGrade = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

export interface Property {
  id: string;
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
