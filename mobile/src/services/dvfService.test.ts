import { fetchDvfMarketSummary } from './dvfService';

describe('fetchDvfMarketSummary', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('resolves citycode via BAN and fetches median price per sqm from FoncierData', async () => {
    const fetchSpy = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          features: [{ properties: { citycode: '69381' } }],
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          code_insee: '69381',
          nom: 'Lyon 1er',
          prix_m2_median: 4843,
          derniers_12_mois: {
            ventes: 424,
            prix_m2_median: 4862,
            prix_m2_median_appartement: 4848,
          },
        }),
      } as Response);

    const summary = await fetchDvfMarketSummary(
      45.767,
      4.8357,
      500,
      'apartment',
    );

    expect(fetchSpy).toHaveBeenNthCalledWith(
      1,
      'https://api-adresse.data.gouv.fr/reverse/?lon=4.8357&lat=45.767',
    );
    expect(fetchSpy).toHaveBeenNthCalledWith(
      2,
      'https://foncierdata.fr/api/v1/commune/69381.json',
    );
    expect(summary).toEqual({
      medianPricePerSqm: 4848,
      sampleCount: 424,
      radiusMeters: 500,
      cityCode: '69381',
      communeName: 'Lyon 1er',
    });
  });

  it('returns null when BAN reverse geocoding returns no citycode', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ features: [] }),
    } as Response);

    const summary = await fetchDvfMarketSummary(45.767, 4.8357);
    expect(summary).toBeNull();
  });

  it('returns null when FoncierData returns 404 (e.g. Alsace-Moselle)', async () => {
    jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          features: [{ properties: { citycode: '67482' } }],
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
      } as Response);

    const summary = await fetchDvfMarketSummary(48.5734, 7.7521);
    expect(summary).toBeNull();
  });
});
