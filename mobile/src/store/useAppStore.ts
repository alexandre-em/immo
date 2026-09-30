import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { DocumentCategory, Property, PropertyStatus } from '../types/property';
import { BudgetState } from '../types/budget';
import { buildSeedProperties } from '../data/seed';
import { generateId } from '../utils/id';
import { buildDocumentChecklist } from '../utils/documents';
import { QueuedMutation, QueuedMutationInput } from '../sync/types';
import { processQueue } from '../sync/processQueue';
import { ThemeMode } from '../theme/resolveTheme';

export interface NewPropertyInput {
  address: string;
  kind: Property['kind'];
  transaction: Property['transaction'];
  price: number;
  surface: number;
  rooms: number;
  contact?: string;
}

interface AppState {
  properties: Property[];
  budget: BudgetState;
  adsRemoved: boolean;
  credits: number;
  /** Rewarded-video views banked since the last credit was earned. Takes
   * several views per credit on purpose — a single view's ad revenue
   * doesn't reliably cover one AI generation's compute cost. */
  adRewardProgress: number;
  syncQueue: QueuedMutation[];
  themeMode: ThemeMode;

  addProperty: (input: NewPropertyInput) => Property;
  setStatus: (id: string, status: PropertyStatus) => void;
  moveRank: (id: string, direction: -1 | 1) => void;
  setNotes: (id: string, notes: string) => void;
  addTag: (
    id: string,
    label: string,
    sentiment: 'positive' | 'negative',
  ) => void;
  removeTag: (id: string, tagId: string) => void;
  addPhoto: (id: string, uri: string, mimeType: string) => void;
  importDocument: (
    propertyId: string,
    documentId: string,
    uri: string,
    mimeType: string,
  ) => void;

  setBudget: (partial: Partial<BudgetState>) => void;
  setAdsRemoved: (value: boolean) => void;
  addCredits: (amount: number) => void;
  setCredits: (amount: number) => void;
  setAdRewardProgress: (value: number) => void;
  setThemeMode: (mode: ThemeMode) => void;

  /** One drain pass over the offline outbox — safe to call anytime (on
   * enqueue, on app foreground, from a manual retry action); never throws,
   * never blocks a screen action on network state. */
  drainQueue: () => Promise<void>;
}

function enqueue(
  queue: QueuedMutation[],
  mutation: QueuedMutationInput,
): QueuedMutation[] {
  return [...queue, { ...mutation, id: generateId('mut') } as QueuedMutation];
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      properties: buildSeedProperties(),
      budget: {},
      adsRemoved: false,
      credits: 0,
      adRewardProgress: 0,
      syncQueue: [],
      themeMode: 'system',

      addProperty: input => {
        const property: Property = {
          id: generateId('prop'),
          syncStatus: 'pending',
          address: input.address,
          kind: input.kind,
          transaction: input.transaction,
          price: input.price,
          surface: input.surface,
          rooms: input.rooms,
          contact: input.contact,
          status: 'to_visit',
          manualRank: get().properties.length,
          documents: buildDocumentChecklist(input.kind, input.transaction),
          amenities: [],
          photos: [],
          notes: '',
          tags: [],
          createdAt: Date.now(),
        };
        set(state => ({
          properties: [...state.properties, property],
          syncQueue: enqueue(state.syncQueue, {
            propertyId: property.id,
            type: 'create',
            payload: {
              address: input.address,
              kind: input.kind,
              transaction: input.transaction,
              price: input.price,
              surface: input.surface,
              rooms: input.rooms,
              contact: input.contact,
            },
          }),
        }));
        void get().drainQueue();
        return property;
      },

      setStatus: (id, status) => {
        set(state => ({
          properties: state.properties.map(p =>
            p.id === id ? { ...p, status } : p,
          ),
          syncQueue: enqueue(state.syncQueue, {
            propertyId: id,
            type: 'update',
            payload: { status },
          }),
        }));
        void get().drainQueue();
      },

      moveRank: (id, direction) =>
        set(state => {
          const sorted = [...state.properties].sort(
            (a, b) => a.manualRank - b.manualRank,
          );
          const index = sorted.findIndex(p => p.id === id);
          const targetIndex = index + direction;
          if (index === -1 || targetIndex < 0 || targetIndex >= sorted.length) {
            return state;
          }
          const a = sorted[index];
          const b = sorted[targetIndex];
          const aRank = a.manualRank;
          const bRank = b.manualRank;
          return {
            properties: state.properties.map(p => {
              if (p.id === a.id) return { ...p, manualRank: bRank };
              if (p.id === b.id) return { ...p, manualRank: aRank };
              return p;
            }),
          };
        }),

      setNotes: (id, notes) => {
        set(state => ({
          properties: state.properties.map(p =>
            p.id === id ? { ...p, notes } : p,
          ),
          syncQueue: enqueue(state.syncQueue, {
            propertyId: id,
            type: 'update',
            payload: { notes },
          }),
        }));
        void get().drainQueue();
      },

      addTag: (id, label, sentiment) => {
        const localTagId = generateId('tag');
        set(state => ({
          properties: state.properties.map(p =>
            p.id === id
              ? {
                  ...p,
                  tags: [...p.tags, { id: localTagId, label, sentiment }],
                }
              : p,
          ),
          syncQueue: enqueue(state.syncQueue, {
            propertyId: id,
            type: 'add-tag',
            localTagId,
            label,
            sentiment,
          }),
        }));
        void get().drainQueue();
      },

      removeTag: (id, tagId) => {
        const tag = get()
          .properties.find(p => p.id === id)
          ?.tags.find(t => t.id === tagId);

        set(state => ({
          properties: state.properties.map(p =>
            p.id === id
              ? { ...p, tags: p.tags.filter(t => t.id !== tagId) }
              : p,
          ),
          // A tag already synced gets a real remove queued against its
          // server id. One that hasn't synced yet has nothing to remove
          // server-side — cancel its still-queued add-tag instead of
          // queuing a remove for a tag the backend never learned about.
          syncQueue: tag?.serverId
            ? enqueue(state.syncQueue, {
                propertyId: id,
                type: 'remove-tag',
                tagId: tag.serverId,
              })
            : state.syncQueue.filter(
                item => !(item.type === 'add-tag' && item.localTagId === tagId),
              ),
        }));
        void get().drainQueue();
      },

      addPhoto: (id, uri, mimeType) => {
        set(state => ({
          properties: state.properties.map(p =>
            p.id === id ? { ...p, photos: [...p.photos, uri] } : p,
          ),
          syncQueue: enqueue(state.syncQueue, {
            propertyId: id,
            type: 'photo',
            fileUri: uri,
            mimeType,
          }),
        }));
        void get().drainQueue();
      },

      importDocument: (propertyId, documentId, uri, mimeType) => {
        const property = get().properties.find(p => p.id === propertyId);
        const document = property?.documents.find(d => d.id === documentId);

        set(state => ({
          properties: state.properties.map(p =>
            p.id === propertyId
              ? {
                  ...p,
                  documents: p.documents.map(d =>
                    d.id === documentId
                      ? { ...d, status: 'received', localFileUri: uri }
                      : d,
                  ),
                }
              : p,
          ),
          syncQueue: document
            ? enqueue(state.syncQueue, {
                propertyId,
                type: 'document',
                category: document.category as DocumentCategory,
                label: document.label,
                fileUri: uri,
                mimeType,
              })
            : state.syncQueue,
        }));
        void get().drainQueue();
      },

      setBudget: partial =>
        set(state => ({ budget: { ...state.budget, ...partial } })),

      setAdsRemoved: value => set({ adsRemoved: value }),

      addCredits: amount => set(state => ({ credits: state.credits + amount })),

      // Sets the balance outright — used to reconcile with the backend's
      // authoritative count after a grant call, rather than trusting local
      // addition to stay correct forever.
      setCredits: amount => set({ credits: amount }),

      setAdRewardProgress: value => set({ adRewardProgress: value }),

      setThemeMode: mode => set({ themeMode: mode }),

      drainQueue: async () => {
        const { syncQueue, properties } = get();
        if (syncQueue.length === 0) return;

        const result = await processQueue(syncQueue, properties);
        if (
          result.removedItemIds.length === 0 &&
          result.propertyPatches.length === 0
        ) {
          return;
        }

        const removed = new Set(result.removedItemIds);
        const patchByLocalId = new Map(
          result.propertyPatches.map(p => [p.localId, p]),
        );

        set(state => ({
          syncQueue: state.syncQueue.filter(item => !removed.has(item.id)),
          properties: state.properties.map(p => {
            const patch = patchByLocalId.get(p.id);
            if (!patch) return p;
            return {
              ...p,
              serverId: patch.serverId ?? p.serverId,
              syncStatus: patch.syncStatus,
              syncError: patch.syncError,
              tags: patch.resolvedTagIds
                ? p.tags.map(t => {
                    const resolved = patch.resolvedTagIds!.find(
                      r => r.localTagId === t.id,
                    );
                    return resolved ? { ...t, serverId: resolved.serverId } : t;
                  })
                : p.tags,
            };
          }),
        }));
      },
    }),
    {
      name: 'appartment-looker-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
