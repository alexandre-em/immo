import { apiClient, ApiError, NetworkError } from './client';

function jsonResponse(status: number, body: unknown) {
  return {
    status,
    ok: status >= 200 && status < 300,
    text: () => Promise.resolve(JSON.stringify(body)),
  } as Response;
}

describe('apiClient', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('attaches the x-user-id header and parses a JSON success response', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue(jsonResponse(200, { ok: true }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await apiClient.get<{ ok: boolean }>('/properties/abc');

    expect(result).toEqual({ ok: true });
    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers['x-user-id']).toEqual(expect.any(String));
  });

  it('sends a JSON body with Content-Type on post', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue(jsonResponse(201, { id: '1' }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    await apiClient.post('/properties', { address: '1 rue Test' });

    const [, init] = fetchMock.mock.calls[0];
    expect(init.method).toBe('POST');
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(init.body).toBe(JSON.stringify({ address: '1 rue Test' }));
  });

  it('sends FormData as-is without a manual Content-Type', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue(jsonResponse(200, { id: '1' }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const form = new FormData();
    await apiClient.postForm('/properties/1/photos', form);

    const [, init] = fetchMock.mock.calls[0];
    expect(init.body).toBe(form);
    expect(init.headers['Content-Type']).toBeUndefined();
  });

  it('resolves undefined on a 204 response', async () => {
    globalThis.fetch = jest
      .fn()
      .mockResolvedValue({
        status: 204,
        ok: true,
        text: () => Promise.resolve(''),
      }) as unknown as typeof fetch;

    const result = await apiClient.del('/properties/1');

    expect(result).toBeUndefined();
  });

  it('throws ApiError with the parsed body on a non-2xx response', async () => {
    globalThis.fetch = jest
      .fn()
      .mockResolvedValue(
        jsonResponse(400, { message: 'address must be set' }),
      ) as unknown as typeof fetch;

    await expect(apiClient.post('/properties', {})).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      message: 'address must be set',
    });
  });

  it('wraps a rejected fetch as NetworkError', async () => {
    globalThis.fetch = jest
      .fn()
      .mockRejectedValue(new Error('offline')) as unknown as typeof fetch;

    await expect(apiClient.get('/properties/1')).rejects.toBeInstanceOf(
      NetworkError,
    );
  });

  it('wraps a missing fetch global as NetworkError', async () => {
    // @ts-expect-error simulating an environment with no fetch at all
    delete globalThis.fetch;

    await expect(apiClient.get('/properties/1')).rejects.toBeInstanceOf(
      NetworkError,
    );
  });

  it('throws ApiError even when the error body has no message', async () => {
    globalThis.fetch = jest
      .fn()
      .mockResolvedValue(jsonResponse(500, {})) as unknown as typeof fetch;

    await expect(apiClient.get('/properties/1')).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
      message: 'Request failed with status 500',
    });
  });

  it.each(['ApiError', 'NetworkError'])(
    '%s is importable and instanceof Error',
    name => {
      const Ctor = name === 'ApiError' ? ApiError : NetworkError;
      const instance =
        name === 'ApiError' ? new ApiError(400, {}) : new NetworkError();
      expect(instance).toBeInstanceOf(Ctor);
      expect(instance).toBeInstanceOf(Error);
    },
  );
});
