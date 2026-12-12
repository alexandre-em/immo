import { fetchDvfMarketSummary } from '../../services/dvfService';
import { createAppStore } from '../index';

import {
  fetchDvfMarketThunk,
  getDvfCacheKey,
  selectDvfMarketStatus,
  selectDvfMarketSummary,
} from './marketSlice';

jest.mock('../../services/dvfService', () => ({
  fetchDvfMarketSummary: jest.fn(),
}));

const mockedFetchDvf = fetchDvfMarketSummary as jest.MockedFunction<
  typeof fetchDvfMarketSummary
>;

describe('marketSlice', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('fetches and caches DVF summary by rounded coordinates and kind', async () => {
    const summary = {
      medianPricePerSqm: 4848,
      sampleCount: 424,
      radiusMeters: 500,
      cityCode: '69381',
      communeName: 'Lyon 1er',
    };
    mockedFetchDvf.mockResolvedValueOnce(summary);

    const store = createAppStore();
    await store.dispatch(
      fetchDvfMarketThunk({
        latitude: 45.76701,
        longitude: 4.83571,
        kind: 'apartment',
      }),
    );

    expect(
      selectDvfMarketSummary(store.getState(), 45.76701, 4.83571, 'apartment'),
    ).toEqual(summary);
    expect(
      selectDvfMarketStatus(store.getState(), 45.76701, 4.83571, 'apartment'),
    ).toBe('succeeded');

    // Second dispatch with same cache key skips network call
    await store.dispatch(
      fetchDvfMarketThunk({
        latitude: 45.76702,
        longitude: 4.83572,
        kind: 'apartment',
      }),
    );
    expect(mockedFetchDvf).toHaveBeenCalledTimes(1);
    expect(getDvfCacheKey(45.76701, 4.83571, 'apartment')).toBe(
      '45.7670,4.8357,apartment',
    );
  });
});
