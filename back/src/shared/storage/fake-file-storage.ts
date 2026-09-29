import {
  FileStoragePort,
  UploadFileInput,
  UploadFileOutput,
} from './file-storage.port';

/** In-memory test double — used by unit tests and, via DI override, e2e tests. */
export class FakeFileStorage implements FileStoragePort {
  public uploaded: UploadFileInput[] = [];
  public signedUrlsRequested: string[] = [];

  async upload(input: UploadFileInput): Promise<UploadFileOutput> {
    this.uploaded.push(input);
    return { key: input.key, url: `fake://${input.key}` };
  }

  async getUrl(key: string): Promise<string> {
    this.signedUrlsRequested.push(key);
    return `fake-signed://${key}`;
  }
}
