import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Property, PropertyStatus } from '../types/property';
import { BudgetState } from '../types/budget';
import { buildSeedProperties } from '../data/seed';
import { generateId } from '../utils/id';
import { buildDocumentChecklist } from '../utils/documents';

export const FREE_TIER_LIMIT = 5;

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
  isPremium: boolean;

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
  addPhoto: (id: string, uri: string) => void;
  importDocument: (propertyId: string, documentId: string, uri: string) => void;

  setBudget: (partial: Partial<BudgetState>) => void;
  togglePremium: () => void;

  canAddProperty: () => boolean;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      properties: buildSeedProperties(),
      budget: {},
      isPremium: false,

      canAddProperty: () => {
        const { properties, isPremium } = get();
        return isPremium || properties.length < FREE_TIER_LIMIT;
      },

      addProperty: input => {
        const property: Property = {
          id: generateId('prop'),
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
        set(state => ({ properties: [...state.properties, property] }));
        return property;
      },

      setStatus: (id, status) =>
        set(state => ({
          properties: state.properties.map(p =>
            p.id === id ? { ...p, status } : p,
          ),
        })),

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

      setNotes: (id, notes) =>
        set(state => ({
          properties: state.properties.map(p =>
            p.id === id ? { ...p, notes } : p,
          ),
        })),

      addTag: (id, label, sentiment) =>
        set(state => ({
          properties: state.properties.map(p =>
            p.id === id
              ? {
                  ...p,
                  tags: [
                    ...p.tags,
                    { id: generateId('tag'), label, sentiment },
                  ],
                }
              : p,
          ),
        })),

      removeTag: (id, tagId) =>
        set(state => ({
          properties: state.properties.map(p =>
            p.id === id
              ? { ...p, tags: p.tags.filter(t => t.id !== tagId) }
              : p,
          ),
        })),

      addPhoto: (id, uri) =>
        set(state => ({
          properties: state.properties.map(p =>
            p.id === id ? { ...p, photos: [...p.photos, uri] } : p,
          ),
        })),

      importDocument: (propertyId, documentId, uri) =>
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
        })),

      setBudget: partial =>
        set(state => ({ budget: { ...state.budget, ...partial } })),

      togglePremium: () => set(state => ({ isPremium: !state.isPremium })),
    }),
    {
      name: 'appartment-looker-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
