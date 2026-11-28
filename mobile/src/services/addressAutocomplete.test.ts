import { searchAddressSuggestions } from './addressAutocomplete';

describe('searchAddressSuggestions', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns empty array for short queries without calling fetch', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');
    const results = await searchAddressSuggestions('14');
    expect(results).toEqual([]);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('maps BAN API features to AddressSuggestion with postalCode, city and GPS', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        features: [
          {
            geometry: { coordinates: [4.8357, 45.764] },
            properties: {
              id: 'ban-1',
              label: '14 Rue de la Paix 69001 Lyon',
              name: '14 Rue de la Paix',
              postcode: '69001',
              city: 'Lyon',
            },
          },
        ],
      }),
    } as Response);

    const results = await searchAddressSuggestions('14 rue de la paix');
    expect(results).toEqual([
      {
        id: 'ban-1',
        label: '14 Rue de la Paix 69001 Lyon',
        street: '14 Rue de la Paix',
        postalCode: '69001',
        city: 'Lyon',
        latitude: 45.764,
        longitude: 4.8357,
      },
    ]);
  });
});
