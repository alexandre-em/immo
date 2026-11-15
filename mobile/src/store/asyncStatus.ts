import type {
  ActionReducerMapBuilder,
  AsyncThunk,
  Draft,
} from '@reduxjs/toolkit';

export type AsyncStatus = 'idle' | 'pending' | 'succeeded' | 'failed';

export interface AsyncRequestState {
  status: AsyncStatus;
  error: string | null;
}

export const createInitialRequestState = (): AsyncRequestState => ({
  status: 'idle',
  error: null,
});

/**
 * Enregistre automatiquement les transitions pending / fulfilled / rejected
 * d'un thunk dans `state.requests[requestKey]` et exécute l'éventuel handler fulfilled.
 */
export function registerThunkStatus<
  TRequests extends Record<string, AsyncRequestState>,
  TState extends { requests: TRequests },
  TReturned,
  TThunkArg,
>(
  builder: ActionReducerMapBuilder<TState>,
  thunk: AsyncThunk<TReturned, TThunkArg, { rejectValue: string }>,
  requestKey: keyof TRequests,
  onFulfilled?: (
    state: Draft<TState>,
    action: ReturnType<typeof thunk.fulfilled>,
  ) => void,
): void {
  builder
    .addCase(thunk.pending, state => {
      const requests = state.requests as Record<
        keyof TRequests,
        AsyncRequestState
      >;
      requests[requestKey] = {
        status: 'pending',
        error: null,
      };
    })
    .addCase(thunk.fulfilled, (state, action) => {
      const requests = state.requests as Record<
        keyof TRequests,
        AsyncRequestState
      >;
      requests[requestKey] = {
        status: 'succeeded',
        error: null,
      };
      onFulfilled?.(state, action);
    })
    .addCase(thunk.rejected, (state, action) => {
      const requests = state.requests as Record<
        keyof TRequests,
        AsyncRequestState
      >;
      const errorMessage =
        (typeof action.payload === 'string' && action.payload) ||
        action.error.message ||
        'Une erreur est survenue';
      requests[requestKey] = {
        status: 'failed',
        error: errorMessage,
      };
    });
}
