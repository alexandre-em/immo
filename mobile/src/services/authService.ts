import AsyncStorage from '@react-native-async-storage/async-storage';

import { resolveDefaultApiBaseUrl } from '../config/apiConfig';
import { configureApiClient } from './apiClient';

export const AUTH_SESSION_STORAGE_KEY = '@carnet_immo/auth_session';

export interface AnonymousSession {
  userId: string;
  token: string;
}

let pendingSessionPromise: Promise<AnonymousSession | null> | null = null;

/**
 * Restaure la session anonyme signée depuis le stockage local ou en crée une
 * via `POST /auth/anonymous`, puis configure `apiClient` avec le Bearer token.
 */
export async function ensureAnonymousSession(): Promise<AnonymousSession | null> {
  if (pendingSessionPromise) {
    return pendingSessionPromise;
  }

  pendingSessionPromise = (async () => {
    try {
      const raw = await AsyncStorage.getItem(AUTH_SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AnonymousSession>;
        if (parsed.userId && parsed.token) {
          configureApiClient({
            userId: parsed.userId,
            authToken: parsed.token,
          });
          return { userId: parsed.userId, token: parsed.token };
        }
      }

      const response = await fetch(
        `${resolveDefaultApiBaseUrl()}/auth/anonymous`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        },
      );
      if (!response.ok) {
        return null;
      }

      const session = (await response.json()) as AnonymousSession;
      if (!session.userId || !session.token) {
        return null;
      }

      await AsyncStorage.setItem(
        AUTH_SESSION_STORAGE_KEY,
        JSON.stringify(session),
      );
      configureApiClient({
        userId: session.userId,
        authToken: session.token,
      });
      return session;
    } catch {
      return null;
    } finally {
      pendingSessionPromise = null;
    }
  })();

  return pendingSessionPromise;
}
