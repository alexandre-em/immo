import * as apiClient from '../../services/apiClient';
import { createAppStore } from '../index';
import {
  debitCreditsThunk,
  fetchCreditsBalanceThunk,
  grantCreditsThunk,
  resetCreditsRequestStatus,
  selectCreditsBalance,
  selectCreditsRequestError,
  selectCreditsRequestStatus,
  selectIsCreditsRequestPending,
} from './creditsSlice';

describe('creditsSlice', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('tracks pending and succeeded status for fetchCreditsBalanceThunk', async () => {
    let resolveRequest!: (value: { userId: string; balance: number }) => void;
    jest.spyOn(apiClient, 'apiRequest').mockImplementationOnce(
      () =>
        new Promise(resolve => {
          resolveRequest = resolve;
        }),
    );

    const store = createAppStore();
    const promise = store.dispatch(fetchCreditsBalanceThunk());
    expect(
      selectIsCreditsRequestPending(store.getState(), 'fetchBalance'),
    ).toBe(true);

    resolveRequest({ userId: 'u1', balance: 12 });
    await promise;

    expect(selectCreditsBalance(store.getState())).toBe(12);
    expect(store.getState().credits.requests.fetchBalance).toEqual({
      status: 'succeeded',
      error: null,
    });
  });

  it('tracks grant and debit thunks including failed status', async () => {
    jest
      .spyOn(apiClient, 'apiRequest')
      .mockResolvedValueOnce({ userId: 'u1', balance: 15 })
      .mockRejectedValueOnce(new Error('Crédits insuffisants'));

    const store = createAppStore();
    await store.dispatch(
      grantCreditsThunk({ amount: 5, referenceId: 'ref-1' }),
    );
    expect(store.getState().credits.balance).toBe(15);
    expect(store.getState().credits.requests.grant.status).toBe('succeeded');

    await store.dispatch(
      debitCreditsThunk({ amount: 20, referenceId: 'ref-2' }),
    );
    expect(selectCreditsRequestStatus(store.getState(), 'debit')).toBe(
      'failed',
    );
    expect(selectCreditsRequestError(store.getState(), 'debit')).toBe(
      'Crédits insuffisants',
    );

    store.dispatch(resetCreditsRequestStatus('debit'));
    expect(store.getState().credits.requests.debit.status).toBe('idle');
  });
});
