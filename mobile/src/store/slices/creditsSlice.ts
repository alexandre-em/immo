import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import { apiRequest } from '../../services/apiClient';
import type {
  CreditsBalanceResponse,
  DebitCreditsPayload,
  GrantCreditsPayload,
} from '../../types/property';
import {
  createInitialRequestState,
  registerThunkStatus,
  type AsyncRequestState,
  type AsyncStatus,
} from '../asyncStatus';

export type CreditsRequestKey = 'fetchBalance' | 'grant' | 'debit';

export interface CreditsState {
  balance: number;
  requests: Record<CreditsRequestKey, AsyncRequestState>;
}

const initialState: CreditsState = {
  balance: 0,
  requests: {
    fetchBalance: createInitialRequestState(),
    grant: createInitialRequestState(),
    debit: createInitialRequestState(),
  },
};

export const fetchCreditsBalanceThunk = createAsyncThunk<
  CreditsBalanceResponse,
  void,
  { rejectValue: string }
>('credits/fetchBalance', async (_, { rejectWithValue }) => {
  try {
    return await apiRequest<CreditsBalanceResponse>('/credits/balance', {
      method: 'GET',
    });
  } catch (err) {
    return rejectWithValue(
      err instanceof Error ? err.message : 'Erreur lors du chargement du solde',
    );
  }
});

export const grantCreditsThunk = createAsyncThunk<
  CreditsBalanceResponse,
  GrantCreditsPayload,
  { rejectValue: string }
>('credits/grant', async (payload, { rejectWithValue }) => {
  try {
    return await apiRequest<CreditsBalanceResponse>('/credits/grant', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    return rejectWithValue(
      err instanceof Error ? err.message : "Erreur lors de l'ajout de crédits",
    );
  }
});

export const debitCreditsThunk = createAsyncThunk<
  CreditsBalanceResponse,
  DebitCreditsPayload,
  { rejectValue: string }
>('credits/debit', async (payload, { rejectWithValue }) => {
  try {
    return await apiRequest<CreditsBalanceResponse>('/credits/debit', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    return rejectWithValue(
      err instanceof Error ? err.message : 'Erreur lors du débit de crédits',
    );
  }
});

const creditsSlice = createSlice({
  name: 'credits',
  initialState,
  reducers: {
    resetCreditsRequestStatus(state, action: PayloadAction<CreditsRequestKey>) {
      state.requests[action.payload] = createInitialRequestState();
    },
  },
  extraReducers: builder => {
    registerThunkStatus(
      builder,
      fetchCreditsBalanceThunk,
      'fetchBalance',
      (state, action) => {
        state.balance = action.payload.balance;
      },
    );
    registerThunkStatus(
      builder,
      grantCreditsThunk,
      'grant',
      (state, action) => {
        state.balance = action.payload.balance;
      },
    );
    registerThunkStatus(
      builder,
      debitCreditsThunk,
      'debit',
      (state, action) => {
        state.balance = action.payload.balance;
      },
    );
  },
});

export const { resetCreditsRequestStatus } = creditsSlice.actions;
export const creditsReducer = creditsSlice.reducer;

type CreditsRootState = { credits: CreditsState };

export const selectCreditsState = (state: CreditsRootState): CreditsState =>
  state.credits;

export const selectCreditsBalance = (state: CreditsRootState): number =>
  state.credits.balance;

export const selectCreditsRequests = (
  state: CreditsRootState,
): Record<CreditsRequestKey, AsyncRequestState> => state.credits.requests;

export const selectCreditsRequest = (
  state: CreditsRootState,
  key: CreditsRequestKey,
): AsyncRequestState => state.credits.requests[key];

export const selectCreditsRequestStatus = (
  state: CreditsRootState,
  key: CreditsRequestKey,
): AsyncStatus => state.credits.requests[key].status;

export const selectCreditsRequestError = (
  state: CreditsRootState,
  key: CreditsRequestKey,
): string | null => state.credits.requests[key].error;

export const selectIsCreditsRequestPending = (
  state: CreditsRootState,
  key: CreditsRequestKey,
): boolean => state.credits.requests[key].status === 'pending';
