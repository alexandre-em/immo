import { getDeviceId } from '../deviceId';
import { API_BASE_URL } from './config';

export class NetworkError extends Error {
  constructor(message = 'Network request failed') {
    super(message);
    this.name = 'NetworkError';
  }
}

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, body: unknown) {
    super(messageFromBody(body, status));
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

function messageFromBody(body: unknown, status: number): string {
  if (body && typeof body === 'object' && 'message' in body) {
    const { message } = body as { message: unknown };
    if (typeof message === 'string') return message;
    if (Array.isArray(message)) return message.join(', ');
  }
  return `Request failed with status ${status}`;
}

function safeParseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

interface RequestOptions {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  json?: unknown;
  form?: FormData;
}

async function request<T>(path: string, options: RequestOptions): Promise<T> {
  const userId = await getDeviceId();
  const headers: Record<string, string> = { 'x-user-id': userId };
  let body: FormData | string | undefined;

  if (options.form) {
    body = options.form;
  } else if (options.json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.json);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method,
      headers,
      body,
    });
  } catch {
    // Covers both a real offline device and this environment's fetch not
    // being mocked/available at all — either way, the caller (the sync
    // queue) should treat this as "try again later", not as a hard failure.
    throw new NetworkError();
  }

  if (response.status === 204) return undefined as T;

  const text = await response.text().catch(() => '');
  const parsed = text ? safeParseJson(text) : undefined;

  if (!response.ok) {
    throw new ApiError(response.status, parsed);
  }

  return parsed as T;
}

export const apiClient = {
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, json?: unknown) =>
    request<T>(path, { method: 'POST', json }),
  patch: <T>(path: string, json?: unknown) =>
    request<T>(path, { method: 'PATCH', json }),
  del: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
  postForm: <T>(path: string, form: FormData) =>
    request<T>(path, { method: 'POST', form }),
};
