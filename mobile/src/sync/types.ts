import { DocumentCategory, TagSentiment } from '../types/property';
import {
  CreatePropertyPayload,
  UpdatePropertyPayload,
} from '../services/api/properties';

export type { SyncStatus } from '../types/property';

// `propertyId` is always the property's stable LOCAL id — never its
// serverId, which may not exist yet when the item is queued. The queue
// processor resolves serverId from current property state at drain time.
export type QueuedMutation =
  | {
      id: string;
      propertyId: string;
      type: 'create';
      payload: CreatePropertyPayload;
    }
  | {
      id: string;
      propertyId: string;
      type: 'update';
      payload: UpdatePropertyPayload;
    }
  | { id: string; propertyId: string; type: 'soft-delete' }
  | {
      id: string;
      propertyId: string;
      type: 'document';
      category: DocumentCategory;
      label: string;
      fileUri: string;
      mimeType: string;
    }
  | {
      id: string;
      propertyId: string;
      type: 'photo';
      fileUri: string;
      mimeType: string;
    }
  | {
      id: string;
      propertyId: string;
      type: 'add-tag';
      /** This tag's stable LOCAL id — reconciled to the backend's real tag
       * id once this mutation syncs (see processQueue's tag resolution). */
      localTagId: string;
      label: string;
      sentiment: TagSentiment;
    }
  | {
      id: string;
      propertyId: string;
      type: 'remove-tag';
      /** Always a SERVER tag id — removing a tag whose add hasn't synced
       * yet just cancels the queued add-tag instead (see useAppStore). */
      tagId: string;
    };

// Plain `Omit<QueuedMutation, 'id'>` collapses to the union's *common* keys
// only (keyof of a union is an intersection) — this distributes over each
// member instead, so a caller building e.g. a 'document' mutation still gets
// `category`/`label`/etc. in the resulting type.
type DistributiveOmit<T, K extends string | number | symbol> = T extends unknown
  ? Omit<T, K>
  : never;

export type QueuedMutationInput = DistributiveOmit<QueuedMutation, 'id'>;
