export type PropertyKind = 'appartement' | 'maison';
export type TransactionType = 'achat' | 'location';
export type PropertyStatus = 'a_visiter' | 'visite' | 'negociation' | 'abandonne';

export type DocumentCategory = 'copro' | 'fiscal' | 'energie';
export type DocumentStatus = 'recu' | 'demande' | 'manquant';

export interface DocumentItem {
  id: string;
  category: DocumentCategory;
  label: string;
  status: DocumentStatus;
  localFileUri?: string;
}

export type AmenityType = 'commerce' | 'ecole' | 'mairie' | 'sport' | 'transport';

export interface Amenity {
  type: AmenityType;
  label: string;
  walkMinutes: number;
}

export type TagSentiment = 'positif' | 'negatif';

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
