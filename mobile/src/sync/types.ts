import { DocumentCategory } from '../types/property';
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
    };
