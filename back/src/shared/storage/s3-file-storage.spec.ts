import { ConfigService } from '@nestjs/config';
import { S3Client } from '@aws-sdk/client-s3';
import { S3FileStorage } from './s3-file-storage';

// No real MinIO/S3 endpoint in this test run: verifies the adapter builds the
// right request and URL, not real network behavior. The MongoDB-backed
// repositories get a real (in-memory) database in their integration specs;
// there is no equivalent lightweight "real" S3-compatible target available
// here, so this stays a mocked-client unit test.
jest.mock('@aws-sdk/client-s3', () => {
  const send = jest.fn().mockResolvedValue({});
  return {
    S3Client: jest.fn().mockImplementation(() => ({ send })),
    PutObjectCommand: jest.fn().mockImplementation((input) => ({ input })),
    GetObjectCommand: jest.fn().mockImplementation((input) => ({ input })),
    DeleteObjectCommand: jest.fn().mockImplementation((input) => ({ input })),
  };
});

jest.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: jest
    .fn()
    .mockResolvedValue('https://signed.example/properties/p1/documents/d1'),
}));

describe('S3FileStorage', () => {
  const config = new ConfigService({
    S3_ENDPOINT: 'http://localhost:9000',
    S3_BUCKET: 'test-bucket',
    S3_PUBLIC_URL: 'http://localhost:9000/test-bucket',
  });

  it('uploads with the given key/body/contentType and returns a public URL', async () => {
    const storage = new S3FileStorage(config);
    const clientInstance = (S3Client as unknown as jest.Mock).mock.results[0]
      .value as { send: jest.Mock };

    const result = await storage.upload({
      key: 'properties/p1/documents/d1',
      body: Buffer.from('hello'),
      contentType: 'application/pdf',
    });

    expect(clientInstance.send).toHaveBeenCalledTimes(1);
    const [command] = clientInstance.send.mock.calls[0] as [{ input: unknown }];
    expect(command.input).toEqual({
      Bucket: 'test-bucket',
      Key: 'properties/p1/documents/d1',
      Body: Buffer.from('hello'),
      ContentType: 'application/pdf',
    });
    expect(result).toEqual({
      key: 'properties/p1/documents/d1',
      url: 'http://localhost:9000/test-bucket/properties/p1/documents/d1',
    });
  });

  it('resolves a key to a presigned, time-limited URL', async () => {
    const { getSignedUrl } = jest.requireMock('@aws-sdk/s3-request-presigner');
    const storage = new S3FileStorage(config);

    const url = await storage.getUrl('properties/p1/documents/d1');

    expect(url).toBe('https://signed.example/properties/p1/documents/d1');
    expect(getSignedUrl).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        input: { Bucket: 'test-bucket', Key: 'properties/p1/documents/d1' },
      }),
      { expiresIn: 900 },
    );
  });

  it('sends a delete request for the given key', async () => {
    const storage = new S3FileStorage(config);
    const clientInstance = (S3Client as unknown as jest.Mock).mock.results[0]
      .value as { send: jest.Mock };

    await storage.delete('properties/p1/photos/ph1');

    // The mocked S3Client shares one `send` jest.fn() across every instance
    // constructed in this file (see the jest.mock factory above), so earlier
    // tests' calls accumulate — assert on the most recent call, not the count.
    const [command] = clientInstance.send.mock.calls.at(-1) as [
      { input: unknown },
    ];
    expect(command.input).toEqual({
      Bucket: 'test-bucket',
      Key: 'properties/p1/photos/ph1',
    });
  });
});
