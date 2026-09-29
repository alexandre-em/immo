import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
  FileStoragePort,
  UploadFileInput,
  UploadFileOutput,
} from './file-storage.port';

/**
 * S3-compatible adapter (works against real AWS S3, Cloudflare R2, or the local
 * MinIO from docker-compose.yml — same client, only the env-configured endpoint
 * changes). Swapping providers is a config change, never a code change.
 */
@Injectable()
export class S3FileStorage implements FileStoragePort {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicUrl: string;
  private readonly signedUrlTtlSeconds: number;

  constructor(config: ConfigService) {
    const endpoint = config.get<string>('S3_ENDPOINT', 'http://localhost:9000');
    this.bucket = config.get<string>('S3_BUCKET', 'appartment-looker');
    // Real S3 buckets already have a public URL scheme; MinIO in dev is served
    // through the same endpoint the client talks to, so default to that.
    this.publicUrl = config.get<string>(
      'S3_PUBLIC_URL',
      `${endpoint}/${this.bucket}`,
    );
    this.signedUrlTtlSeconds = Number(
      config.get<string>('S3_SIGNED_URL_TTL_SECONDS', '900'),
    );

    this.client = new S3Client({
      endpoint,
      region: config.get<string>('S3_REGION', 'us-east-1'),
      // MinIO needs path-style URLs (bucket.endpoint/... fails without real DNS/TLS
      // for the bucket subdomain); real S3 is fine with either.
      forcePathStyle:
        config.get<string>('S3_FORCE_PATH_STYLE', 'true') === 'true',
      credentials: {
        accessKeyId: config.get<string>('S3_ACCESS_KEY_ID', 'minioadmin'),
        secretAccessKey: config.get<string>(
          'S3_SECRET_ACCESS_KEY',
          'minioadmin',
        ),
      },
    });
  }

  async upload(input: UploadFileInput): Promise<UploadFileOutput> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: input.key,
        Body: input.body,
        ContentType: input.contentType,
      }),
    );

    return { key: input.key, url: `${this.publicUrl}/${input.key}` };
  }

  async getUrl(key: string): Promise<string> {
    return getSignedUrl(
      this.client,
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
      { expiresIn: this.signedUrlTtlSeconds },
    );
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
  }
}
