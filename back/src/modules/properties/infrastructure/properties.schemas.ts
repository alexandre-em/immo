import { Document, Schema } from 'mongoose';
import {
  AmenityType,
  DocumentCategory,
  DocumentStatus,
  DpeGrade,
  PropertyKind,
  PropertyStatus,
  TagSentiment,
  TransactionType,
} from '../domain/property.entity';

export const PROPERTY_MODEL = 'Property';

interface DocumentItemSubdocument {
  id: string;
  category: DocumentCategory;
  label: string;
  status: DocumentStatus;
  fileKey?: string;
  fileUrl?: string;
}

interface AmenitySubdocument {
  type: AmenityType;
  label: string;
  walkMinutes: number;
}

interface TagSubdocument {
  id: string;
  label: string;
  sentiment: TagSentiment;
}

export interface PropertyDocument extends Document<string> {
  userId: string;
  address: string;
  postalCode?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  kind: PropertyKind;
  transaction: TransactionType;
  price: number;
  surface: number;
  rooms: number;
  floor?: number;
  chargesMonthly?: number;
  dpe?: DpeGrade;
  contact?: string;
  listingUrl?: string;
  status: PropertyStatus;
  manualRank: number;
  documents: DocumentItemSubdocument[];
  amenities: AmenitySubdocument[];
  photos: string[];
  notes: string;
  tags: TagSubdocument[];
  createdAt: Date;
  deletedAt?: Date;
}

const DocumentItemSchema = new Schema<DocumentItemSubdocument>(
  {
    id: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ['condo', 'tax', 'energy'],
    },
    label: { type: String, required: true },
    status: {
      type: String,
      required: true,
      enum: ['received', 'requested', 'missing'],
    },
    fileKey: { type: String },
    fileUrl: { type: String },
  },
  { _id: false },
);

const AmenitySchema = new Schema<AmenitySubdocument>(
  {
    type: {
      type: String,
      required: true,
      enum: ['shop', 'school', 'townhall', 'gym', 'transit'],
    },
    label: { type: String, required: true },
    walkMinutes: { type: Number, required: true },
  },
  { _id: false },
);

const TagSchema = new Schema<TagSubdocument>(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    sentiment: { type: String, required: true, enum: ['positive', 'negative'] },
  },
  { _id: false },
);

export const PropertySchema = new Schema<PropertyDocument>(
  {
    _id: { type: String, required: true },
    userId: { type: String, required: true, index: true },
    address: { type: String, required: true },
    postalCode: { type: String },
    city: { type: String },
    latitude: { type: Number },
    longitude: { type: Number },
    kind: { type: String, required: true, enum: ['apartment', 'house'] },
    transaction: { type: String, required: true, enum: ['buy', 'rent'] },
    price: { type: Number, required: true, min: 0 },
    surface: { type: Number, required: true, min: 0 },
    rooms: { type: Number, required: true, min: 1 },
    floor: { type: Number },
    chargesMonthly: { type: Number },
    dpe: { type: String, enum: ['A', 'B', 'C', 'D', 'E', 'F', 'G'] },
    contact: { type: String },
    listingUrl: { type: String },
    status: {
      type: String,
      required: true,
      enum: ['to_visit', 'visited', 'negotiating', 'abandoned'],
    },
    manualRank: { type: Number, required: true },
    documents: { type: [DocumentItemSchema], default: [] },
    amenities: { type: [AmenitySchema], default: [] },
    photos: { type: [String], default: [] },
    notes: { type: String, default: '' },
    tags: { type: [TagSchema], default: [] },
    createdAt: { type: Date, required: true },
    deletedAt: { type: Date },
  },
  { collection: 'properties', versionKey: false },
);
