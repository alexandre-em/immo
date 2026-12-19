import AsyncStorage from '@react-native-async-storage/async-storage';

import { apiRequest, configureApiClient } from './apiClient';
import {
  AUTH_SESSION_STORAGE_KEY,
  ensureAnonymousSession,
} from './authService';

describe('authService', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    configureApiClient({ userId: 'demo-user', authToken: undefined });
  });

  it('restores existing session from AsyncStorage and configures Bearer auth', async () => {
    jest
      .spyOn(AsyncStorage, 'getItem')
      .mockResolvedValueOnce(
        JSON.stringify({ userId: 'u-saved', token: 'jwt-saved' }),
      );
    const fetchSpy = jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    } as Response);

    const session = await ensureAnonymousSession();
    expect(session).toEqual({ userId: 'u-saved', token: 'jwt-saved' });

    await apiRequest('/properties');
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/properties'),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt-saved',
        }),
      }),
    );
  });

  it('requests a new anonymous session when none is stored', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockResolvedValueOnce(null);
    const setItemSpy = jest
      .spyOn(AsyncStorage, 'setItem')
      .mockResolvedValueOnce();
    jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({ userId: 'u-new', token: 'jwt-new' }),
    } as Response);

    const session = await ensureAnonymousSession();
    expect(session).toEqual({ userId: 'u-new', token: 'jwt-new' });
    expect(setItemSpy).toHaveBeenCalledWith(
      AUTH_SESSION_STORAGE_KEY,
      JSON.stringify({ userId: 'u-new', token: 'jwt-new' }),
    );
  });
});
