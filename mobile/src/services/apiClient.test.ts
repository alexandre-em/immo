import {
  PROD_API_BASE_URL,
  resolveDefaultApiBaseUrl,
} from '../config/apiConfig';
import { apiRequest, configureApiClient } from './apiClient';

describe('apiConfig & apiClient', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    configureApiClient({ baseUrl: resolveDefaultApiBaseUrl() });
  });

  it('normalizes trailing slashes from API base URL', () => {
    expect(resolveDefaultApiBaseUrl()).toBe(PROD_API_BASE_URL);
    expect(
      resolveDefaultApiBaseUrl('https://api.carnet-immo.alexandre-em.fr/'),
    ).toBe('https://api.carnet-immo.alexandre-em.fr');
  });

  it('uses configured baseUrl for apiRequest', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    } as Response);

    configureApiClient({ baseUrl: 'https://staging.example.com' });
    await apiRequest('/health');

    expect(fetchSpy).toHaveBeenCalledWith(
      'https://staging.example.com/health',
      expect.objectContaining({
        headers: expect.objectContaining({
          'x-user-id': 'demo-user',
        }),
      }),
    );
  });
});
