import { useAppStore } from '../store/useAppStore';
import {
  CREDITS_PACKS,
  purchaseCreditsPack,
  purchaseRemoveAds,
  restorePurchases,
} from './purchases';

const initialState = useAppStore.getState();

beforeEach(() => {
  useAppStore.setState(initialState, true);
});

describe('purchaseRemoveAds', () => {
  it('marks ads as removed', async () => {
    expect(useAppStore.getState().adsRemoved).toBe(false);

    const result = await purchaseRemoveAds();

    expect(result.adsRemoved).toBe(true);
    expect(useAppStore.getState().adsRemoved).toBe(true);
  });

  describe('backend entitlement grant', () => {
    const originalFetch = globalThis.fetch;

    afterEach(() => {
      globalThis.fetch = originalFetch;
    });

    it('calls the entitlements grant endpoint with ads_removed', async () => {
      const fetchMock = jest.fn().mockResolvedValue({
        status: 200,
        ok: true,
        text: () =>
          Promise.resolve(
            JSON.stringify({ userId: 'u1', types: ['ads_removed'] }),
          ),
      });
      globalThis.fetch = fetchMock as unknown as typeof fetch;

      await purchaseRemoveAds();

      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toContain('/entitlements/grant');
      expect(JSON.parse(init.body as string)).toEqual({
        type: 'ads_removed',
      });
    });

    it('keeps the local flag set when the backend call fails', async () => {
      globalThis.fetch = jest
        .fn()
        .mockRejectedValue(new Error('offline')) as unknown as typeof fetch;

      const result = await purchaseRemoveAds();

      expect(result.adsRemoved).toBe(true);
      expect(useAppStore.getState().adsRemoved).toBe(true);
    });
  });
});

describe('restorePurchases', () => {
  it('reflects the current adsRemoved flag when the backend is unreachable', async () => {
    useAppStore.getState().setAdsRemoved(true);

    const result = await restorePurchases();

    expect(result.adsRemoved).toBe(true);
  });

  it('reports no purchase when nothing was bought and the backend is unreachable', async () => {
    const result = await restorePurchases();

    expect(result.adsRemoved).toBe(false);
  });

  describe('backend entitlement reconciliation', () => {
    const originalFetch = globalThis.fetch;

    afterEach(() => {
      globalThis.fetch = originalFetch;
    });

    it('sets adsRemoved from the backend even when the local flag disagrees', async () => {
      globalThis.fetch = jest.fn().mockResolvedValue({
        status: 200,
        ok: true,
        text: () =>
          Promise.resolve(
            JSON.stringify({ userId: 'u1', types: ['ads_removed'] }),
          ),
      }) as unknown as typeof fetch;

      const result = await restorePurchases();

      expect(result.adsRemoved).toBe(true);
      expect(useAppStore.getState().adsRemoved).toBe(true);
    });

    it('clears a stale local adsRemoved flag when the backend has no record of it', async () => {
      useAppStore.getState().setAdsRemoved(true);
      globalThis.fetch = jest.fn().mockResolvedValue({
        status: 200,
        ok: true,
        text: () =>
          Promise.resolve(JSON.stringify({ userId: 'u1', types: [] })),
      }) as unknown as typeof fetch;

      const result = await restorePurchases();

      expect(result.adsRemoved).toBe(false);
      expect(useAppStore.getState().adsRemoved).toBe(false);
    });
  });
});

describe('purchaseCreditsPack', () => {
  it('adds the pack amount to the credits balance', async () => {
    const pack = CREDITS_PACKS[0];

    const result = await purchaseCreditsPack(pack.id);

    expect(result.credits).toBe(pack.credits);
    expect(useAppStore.getState().credits).toBe(pack.credits);
  });

  it('accumulates across multiple purchases', async () => {
    await purchaseCreditsPack(CREDITS_PACKS[0].id);
    await purchaseCreditsPack(CREDITS_PACKS[1].id);

    expect(useAppStore.getState().credits).toBe(
      CREDITS_PACKS[0].credits + CREDITS_PACKS[1].credits,
    );
  });

  it('rejects an unknown pack id', async () => {
    await expect(purchaseCreditsPack('nope')).rejects.toThrow();
  });

  describe('backend reconciliation', () => {
    const originalFetch = globalThis.fetch;

    afterEach(() => {
      globalThis.fetch = originalFetch;
    });

    it('reconciles the local balance with the backend after a successful grant', async () => {
      globalThis.fetch = jest.fn().mockResolvedValue({
        status: 200,
        ok: true,
        text: () =>
          Promise.resolve(JSON.stringify({ userId: 'u1', balance: 999 })),
      }) as unknown as typeof fetch;

      await purchaseCreditsPack(CREDITS_PACKS[0].id);

      // The backend's balance wins over the naive local sum once it answers.
      expect(useAppStore.getState().credits).toBe(999);
    });

    it('keeps the optimistic local balance when the backend call fails', async () => {
      globalThis.fetch = jest
        .fn()
        .mockRejectedValue(new Error('offline')) as unknown as typeof fetch;
      const pack = CREDITS_PACKS[0];

      const result = await purchaseCreditsPack(pack.id);

      expect(result.credits).toBe(pack.credits);
      expect(useAppStore.getState().credits).toBe(pack.credits);
    });
  });
});
