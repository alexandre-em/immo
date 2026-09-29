import { Property } from '../types/property';
import { ApiError, NetworkError } from '../services/api/client';
import * as propertiesApi from '../services/api/properties';
import { QueuedMutation, SyncStatus } from './types';

export interface PropertySyncPatch {
  localId: string;
  serverId?: string;
  syncStatus: SyncStatus;
  syncError?: string;
}

export interface ProcessQueueResult {
  removedItemIds: string[];
  propertyPatches: PropertySyncPatch[];
}

/**
 * One drain pass over the outbox. Pure with respect to the store — takes a
 * snapshot of the queue/properties, talks to the real API, and returns what
 * changed for the caller (src/store/useAppStore.ts's `drainQueue`) to apply.
 *
 * Ordering: a property's own `create` must sync before any other mutation
 * for it can — enforced by gating on `serverId`, not by array order, so it
 * holds even if items end up processed out of their original sequence.
 */
export async function processQueue(
  queue: QueuedMutation[],
  properties: Property[],
): Promise<ProcessQueueResult> {
  const removedItemIds: string[] = [];
  const touchedLocalIds = new Set<string>();
  const erroredLocalIds = new Map<string, string>();
  const serverIdByLocalId = new Map<string, string | undefined>(
    properties.map(p => [p.id, p.serverId]),
  );

  for (const item of queue) {
    const property = properties.find(p => p.id === item.propertyId);
    if (!property) {
      // Property no longer exists locally — nothing left to sync it to.
      removedItemIds.push(item.id);
      continue;
    }
    touchedLocalIds.add(item.propertyId);

    const serverId = serverIdByLocalId.get(item.propertyId);
    if (item.type !== 'create' && !serverId) {
      // Waiting on this property's own create to sync first.
      continue;
    }

    try {
      if (item.type === 'create') {
        if (serverId) {
          removedItemIds.push(item.id); // already created in an earlier pass
          continue;
        }
        const remote = await propertiesApi.createProperty(item.payload);
        serverIdByLocalId.set(item.propertyId, remote.id);
      } else if (item.type === 'update') {
        await propertiesApi.updateProperty(serverId as string, item.payload);
      } else if (item.type === 'soft-delete') {
        await propertiesApi.softDeleteProperty(serverId as string);
      } else if (item.type === 'document') {
        await propertiesApi.uploadPropertyDocument(serverId as string, {
          category: item.category,
          label: item.label,
          fileUri: item.fileUri,
          mimeType: item.mimeType,
        });
      } else {
        await propertiesApi.uploadPropertyPhoto(serverId as string, {
          fileUri: item.fileUri,
          mimeType: item.mimeType,
        });
      }
      removedItemIds.push(item.id);
      erroredLocalIds.delete(item.propertyId);
    } catch (err) {
      if (err instanceof NetworkError) {
        // Offline (or unreachable) — leave it queued, try again next drain.
        continue;
      }
      // The server rejected this outright (or something unexpected broke) —
      // don't retry forever, surface it instead.
      const message =
        err instanceof ApiError ? err.message : 'Échec de synchronisation';
      erroredLocalIds.set(item.propertyId, message);
      removedItemIds.push(item.id);
    }
  }

  const removedSet = new Set(removedItemIds);
  const stillQueuedLocalIds = new Set(
    queue.filter(item => !removedSet.has(item.id)).map(item => item.propertyId),
  );

  const propertyPatches: PropertySyncPatch[] = [];
  for (const localId of touchedLocalIds) {
    const resolvedServerId = serverIdByLocalId.get(localId);
    const original = properties.find(p => p.id === localId);
    const serverIdChanged = resolvedServerId !== original?.serverId;

    const hasError = erroredLocalIds.has(localId);
    const stillQueued = stillQueuedLocalIds.has(localId);
    const syncStatus: SyncStatus = hasError
      ? 'error'
      : stillQueued
        ? 'pending'
        : 'synced';

    propertyPatches.push({
      localId,
      serverId: serverIdChanged ? resolvedServerId : undefined,
      syncStatus,
      syncError: hasError ? erroredLocalIds.get(localId) : undefined,
    });
  }

  return { removedItemIds, propertyPatches };
}
