import { fetchDvfMarketSummary } from './dvfService';

describe('fetchDvfMarketSummary', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('computes median price per sqm from DVF mutations', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        resultats: [
          { valeur_fonciere: 200000, surface_reelle_bati: 50 }, // 4000
          { valeur_fonciere: 300000, surface_reelle_bati: 60 }, // 5000
          { valeur_fonciere: 360000, surface_reelle_bati: 60 }, // 6000
          { valeur_fonciere: 10000, surface_reelle_bati: 5 }, // ignored (<10m2)
        ],
      }),
    } as Response);

    const summary = await fetchDvfMarketSummary(45.764, 4.8357);
    expect(summary).toEqual({
      medianPricePerSqm: 5000,
      sampleCount: 3,
      radiusMeters: 500,
    });
  });

  it('returns null when no valid mutations are found', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ resultats: [] }),
    } as Response);

    const summary = await fetchDvfMarketSummary(45.764, 4.8357);
    expect(summary).toBeNull();
  });
});
