import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import {
  fetchDvfMarketSummary,
  type DvfMarketSummary,
} from '../../services/dvfService';
import type { PropertyKind } from '../../types/property';
import type { AsyncStatus } from '../asyncStatus';
import type { RootState } from '../index';

export interface FetchDvfMarketPayload {
  latitude: number;
  longitude: number;
  kind?: PropertyKind;
  radiusMeters?: number;
}

export interface MarketState {
  entries: Record<string, DvfMarketSummary | null>;
  statuses: Record<string, AsyncStatus>;
}

const initialState: MarketState = {
  entries: {},
  statuses: {},
};

export function getDvfCacheKey(
  latitude: number,
  longitude: number,
  kind?: PropertyKind,
): string {
  return `${latitude.toFixed(4)},${longitude.toFixed(4)},${kind ?? 'all'}`;
}

export const fetchDvfMarketThunk = createAsyncThunk<
  { key: string; summary: DvfMarketSummary | null },
  FetchDvfMarketPayload,
  { state: { market: MarketState }; rejectValue: string }
>(
  'market/fetchDvf',
  async (
    { latitude, longitude, kind, radiusMeters = 500 },
    { rejectWithValue },
  ) => {
    const key = getDvfCacheKey(latitude, longitude, kind);
    try {
      const summary = await fetchDvfMarketSummary(
        latitude,
        longitude,
        radiusMeters,
        kind,
      );
      return { key, summary };
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Erreur lors du chargement DVF',
      );
    }
  },
  {
    condition: ({ latitude, longitude, kind }, { getState }) => {
      const key = getDvfCacheKey(latitude, longitude, kind);
      const status = getState().market.statuses[key];
      return status !== 'pending' && status !== 'succeeded';
    },
  },
);

const marketSlice = createSlice({
  name: 'market',
  initialState,
  reducers: {
    clearMarketCache(state) {
      state.entries = {};
      state.statuses = {};
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchDvfMarketThunk.pending, (state, action) => {
        const key = getDvfCacheKey(
          action.meta.arg.latitude,
          action.meta.arg.longitude,
          action.meta.arg.kind,
        );
        state.statuses[key] = 'pending';
      })
      .addCase(fetchDvfMarketThunk.fulfilled, (state, action) => {
        state.statuses[action.payload.key] = 'succeeded';
        state.entries[action.payload.key] = action.payload.summary;
      })
      .addCase(fetchDvfMarketThunk.rejected, (state, action) => {
        const key = getDvfCacheKey(
          action.meta.arg.latitude,
          action.meta.arg.longitude,
          action.meta.arg.kind,
        );
        state.statuses[key] = 'failed';
      });
  },
});

export const { clearMarketCache } = marketSlice.actions;
export const marketReducer = marketSlice.reducer;

export const selectDvfMarketSummary = (
  state: RootState,
  latitude?: number,
  longitude?: number,
  kind?: PropertyKind,
): DvfMarketSummary | null => {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    return null;
  }
  const key = getDvfCacheKey(latitude, longitude, kind);
  return state.market.entries[key] ?? null;
};

export const selectDvfMarketStatus = (
  state: RootState,
  latitude?: number,
  longitude?: number,
  kind?: PropertyKind,
): AsyncStatus => {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    return 'idle';
  }
  const key = getDvfCacheKey(latitude, longitude, kind);
  return state.market.statuses[key] ?? 'idle';
};
