import { apiClient } from './client';
import {
  DocumentCategory,
  DpeGrade,
  PropertyKind,
  PropertyStatus,
  TagSentiment,
  TransactionType,
} from '../../types/property';

// Shape of a property as the backend returns it (back/…/property-response.mapper.ts) —
// deliberately distinct from the local `Property` type: the backend never
// knows about `syncStatus`/`serverId`/local file uris, and resolves
// documents[].fileUrl / photos[] to signed URLs instead of local paths.
export interface RemoteProperty {
  id: string;
  userId: string;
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
  documents: Array<{
    id: string;
    category: DocumentCategory;
    label: string;
    status: 'received' | 'requested' | 'missing';
    fileUrl?: string;
  }>;
  amenities: unknown[];
  photos: string[];
  notes: string;
  tags: Array<{ id: string; label: string; sentiment: TagSentiment }>;
  createdAt: string;
}

export interface CreatePropertyPayload {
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
}

// Only the fields the backend's PATCH /properties/:id actually accepts —
// documents/photos/tags/manualRank each have their own endpoints (or, for
// tags/manualRank, no backend support at all yet).
export interface UpdatePropertyPayload {
  address?: string;
  kind?: PropertyKind;
  transaction?: TransactionType;
  price?: number;
  surface?: number;
  rooms?: number;
  floor?: number;
  chargesMonthly?: number;
  dpe?: DpeGrade;
  contact?: string;
  status?: PropertyStatus;
  notes?: string;
}

export function createProperty(
  payload: CreatePropertyPayload,
): Promise<RemoteProperty> {
  return apiClient.post<RemoteProperty>('/properties', payload);
}

export function getProperty(serverId: string): Promise<RemoteProperty> {
  return apiClient.get<RemoteProperty>(`/properties/${serverId}`);
}

export function updateProperty(
  serverId: string,
  payload: UpdatePropertyPayload,
): Promise<RemoteProperty> {
  return apiClient.patch<RemoteProperty>(`/properties/${serverId}`, payload);
}

export function softDeleteProperty(serverId: string): Promise<void> {
  return apiClient.post<void>(`/properties/${serverId}/soft-delete`);
}

export function addPropertyTag(
  serverId: string,
  input: { label: string; sentiment: TagSentiment },
): Promise<RemoteProperty> {
  return apiClient.post<RemoteProperty>(`/properties/${serverId}/tags`, input);
}

export function removePropertyTag(
  serverId: string,
  tagId: string,
): Promise<RemoteProperty> {
  return apiClient.del<RemoteProperty>(`/properties/${serverId}/tags/${tagId}`);
}

function fileNameFromUri(uri: string, fallbackExt: string): string {
  const last = uri.split('/').pop();
  return last && last.includes('.') ? last : `upload.${fallbackExt}`;
}

export function uploadPropertyDocument(
  serverId: string,
  input: {
    category: DocumentCategory;
    label: string;
    fileUri: string;
    mimeType: string;
  },
): Promise<RemoteProperty> {
  const form = new FormData();
  form.append('category', input.category);
  form.append('label', input.label);
  // React Native's fetch/FormData accepts this { uri, type, name } shape and
  // streams the file directly — no manual byte-reading needed.
  form.append('file', {
    uri: input.fileUri,
    type: input.mimeType,
    name: fileNameFromUri(input.fileUri, 'pdf'),
  } as unknown as Blob);

  return apiClient.postForm<RemoteProperty>(
    `/properties/${serverId}/documents`,
    form,
  );
}

export function uploadPropertyPhoto(
  serverId: string,
  input: { fileUri: string; mimeType: string },
): Promise<RemoteProperty> {
  const form = new FormData();
  form.append('file', {
    uri: input.fileUri,
    type: input.mimeType,
    name: fileNameFromUri(input.fileUri, 'jpg'),
  } as unknown as Blob);

  return apiClient.postForm<RemoteProperty>(
    `/properties/${serverId}/photos`,
    form,
  );
}
