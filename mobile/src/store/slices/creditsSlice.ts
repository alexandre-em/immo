import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import { apiRequest } from '../../services/apiClient';
import type {
  AdRewardStatusResponse,
  ClaimAdRewardResponse,
  CreditsBalanceResponse,
  DebitCreditsPayload,
  EntitlementsResponse,
  GrantCreditsPayload,
  VerifyIapPurchasePayload,
  VerifyIapPurchaseResponse,
} from '../../types/property';
import {
  createInitialRequestState,
  registerThunkStatus,
  type AsyncRequestState,
  type AsyncStatus,
} from '../asyncStatus';

export type CreditsRequestKey =
  | 'fetchBalance'
  | 'grant'
  | 'debit'
  | 'fetchEntitlements'
  | 'grantAdFree'
  | 'verifyIap'
  | 'fetchAdRewardStatus'
  | 'claimAdReward';

export const REWARDED_ADS_PER_CREDIT = 10;

export interface CreditsState {
  balance: number;
  isAdFree: boolean;
  rewardedAdsWatched: number;
  dailyRewardClaimed: boolean;
  requests: Record<CreditsRequestKey, AsyncRequestState>;
}

const initialState: CreditsState = {
  balance: 0,
  isAdFree: false,
  rewardedAdsWatched: 0,
  dailyRewardClaimed: false,
  requests: {
    fetchBalance: createInitialRequestState(),
    grant: createInitialRequestState(),
    debit: createInitialRequestState(),
    fetchEntitlements: createInitialRequestState(),
    grantAdFree: createInitialRequestState(),
    verifyIap: createInitialRequestState(),
    fetchAdRewardStatus: createInitialRequestState(),
    claimAdReward: createInitialRequestState(),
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

export const verifyIapPurchaseThunk = createAsyncThunk<
  VerifyIapPurchaseResponse,
  VerifyIapPurchasePayload,
  { rejectValue: string }
>('credits/verifyIap', async (payload, { rejectWithValue }) => {
  try {
    return await apiRequest<VerifyIapPurchaseResponse>('/iap/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    return rejectWithValue(
      err instanceof Error
        ? err.message
        : "Erreur lors de la vérification de l'achat",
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

export const fetchEntitlementsThunk = createAsyncThunk<
  EntitlementsResponse,
  void,
  { rejectValue: string }
>('credits/fetchEntitlements', async (_, { rejectWithValue }) => {
  try {
    return await apiRequest<EntitlementsResponse>('/entitlements', {
      method: 'GET',
    });
  } catch (err) {
    return rejectWithValue(
      err instanceof Error
        ? err.message
        : 'Erreur lors du chargement des droits acquis',
    );
  }
});

export const fetchAdRewardStatusThunk = createAsyncThunk<
  AdRewardStatusResponse,
  void,
  { rejectValue: string }
>('credits/fetchAdRewardStatus', async (_, { rejectWithValue }) => {
  try {
    return await apiRequest<AdRewardStatusResponse>(
      '/credits/ad-reward-status',
      { method: 'GET' },
    );
  } catch (err) {
    return rejectWithValue(
      err instanceof Error
        ? err.message
        : 'Erreur lors du chargement de la progression pub',
    );
  }
});

export const claimAdRewardThunk = createAsyncThunk<
  ClaimAdRewardResponse,
  void,
  { rejectValue: string }
>('credits/claimAdReward', async (_, { rejectWithValue }) => {
  try {
    return await apiRequest<ClaimAdRewardResponse>('/credits/ad-reward-claim', {
      method: 'POST',
    });
  } catch (err) {
    return rejectWithValue(
      err instanceof Error
        ? err.message
        : 'Erreur lors de la validation de la pub récompensée',
    );
  }
});

export const grantAdFreeEntitlementThunk = createAsyncThunk<
  EntitlementsResponse,
  void,
  { rejectValue: string }
>('credits/grantAdFree', async (_, { rejectWithValue }) => {
  try {
    return await apiRequest<EntitlementsResponse>('/entitlements/grant', {
      method: 'POST',
      body: JSON.stringify({ type: 'ads_removed' }),
    });
  } catch (err) {
    return rejectWithValue(
      err instanceof Error
        ? err.message
        : 'Erreur lors de la suppression des publicités',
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
    setAdFree(state, action: PayloadAction<boolean>) {
      state.isAdFree = action.payload;
    },
    incrementRewardedAd(state) {
      if (state.dailyRewardClaimed) {
        return;
      }
      const next = state.rewardedAdsWatched + 1;
      if (next >= REWARDED_ADS_PER_CREDIT) {
        state.rewardedAdsWatched = REWARDED_ADS_PER_CREDIT;
        state.dailyRewardClaimed = true;
      } else {
        state.rewardedAdsWatched = next;
      }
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
    registerThunkStatus(
      builder,
      fetchEntitlementsThunk,
      'fetchEntitlements',
      (state, action) => {
        state.isAdFree = action.payload.types.includes('ads_removed');
      },
    );
    registerThunkStatus(
      builder,
      grantAdFreeEntitlementThunk,
      'grantAdFree',
      (state, action) => {
        state.isAdFree = action.payload.types.includes('ads_removed');
      },
    );
    registerThunkStatus(
      builder,
      verifyIapPurchaseThunk,
      'verifyIap',
      (state, action) => {
        if (typeof action.payload.balance === 'number') {
          state.balance = action.payload.balance;
        }
        if (action.payload.types?.includes('ads_removed')) {
          state.isAdFree = true;
        }
      },
    );
    registerThunkStatus(
      builder,
      fetchAdRewardStatusThunk,
      'fetchAdRewardStatus',
      (state, action) => {
        state.rewardedAdsWatched = action.payload.progressCount;
        state.dailyRewardClaimed = !action.payload.canClaimToday;
        state.balance = action.payload.balance;
      },
    );
    registerThunkStatus(
      builder,
      claimAdRewardThunk,
      'claimAdReward',
      (state, action) => {
        state.rewardedAdsWatched = action.payload.progressCount;
        state.dailyRewardClaimed = !action.payload.canClaimToday;
        state.balance = action.payload.balance;
      },
    );
  },
});

export const { resetCreditsRequestStatus, setAdFree, incrementRewardedAd } =
  creditsSlice.actions;
export const creditsReducer = creditsSlice.reducer;

type CreditsRootState = { credits: CreditsState };

export const selectCreditsState = (state: CreditsRootState): CreditsState =>
  state.credits;

export const selectCreditsBalance = (state: CreditsRootState): number =>
  state.credits.balance;

export const selectIsAdFree = (state: CreditsRootState): boolean =>
  state.credits.isAdFree;

export const selectRewardedAdsWatched = (state: CreditsRootState): number =>
  state.credits.rewardedAdsWatched;

export const selectDailyRewardClaimed = (state: CreditsRootState): boolean =>
  state.credits.dailyRewardClaimed;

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
