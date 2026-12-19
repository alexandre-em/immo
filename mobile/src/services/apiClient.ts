import { resolveDefaultApiBaseUrl } from '../config/apiConfig';

const DEFAULT_BASE_URL = resolveDefaultApiBaseUrl();

export interface ApiClientConfig {
  baseUrl?: string;
  userId?: string;
  authToken?: string;
}

let currentConfig: { baseUrl: string; userId: string; authToken?: string } = {
  baseUrl: DEFAULT_BASE_URL,
  userId: 'demo-user',
  authToken: undefined,
};

export function configureApiClient(config: ApiClientConfig): void {
  currentConfig = {
    ...currentConfig,
    ...config,
  };
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(currentConfig.authToken
      ? { Authorization: `Bearer ${currentConfig.authToken}` }
      : { 'x-user-id': currentConfig.userId }),
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...((options.headers as Record<string, string> | undefined) ?? {}),
  };

  const response = await fetch(`${currentConfig.baseUrl}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const body = (await response.json()) as { message?: string };
      if (body?.message) {
        message = Array.isArray(body.message)
          ? body.message.join(', ')
          : String(body.message);
      }
    } catch {
      // Ignore JSON parse errors on error payloads
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
