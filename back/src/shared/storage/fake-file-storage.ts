import {
  FileStoragePort,
  UploadFileInput,
  UploadFileOutput,
} from './file-storage.port';

/** In-memory test double — used by unit tests and, via DI override, e2e tests. */
export class FakeFileStorage implements FileStoragePort {
  public uploaded: UploadFileInput[] = [];
  public signedUrlsRequested: string[] = [];
  public deleted: string[] = [];
  /** Keys in here make `delete` reject, to test partial-failure handling. */
  public deleteFailuresFor = new Set<string>();

  async upload(input: UploadFileInput): Promise<UploadFileOutput> {
    this.uploaded.push(input);
    return { key: input.key, url: `fake://${input.key}` };
  }

  async getUrl(key: string): Promise<string> {
    this.signedUrlsRequested.push(key);
    return `fake-signed://${key}`;
  }

  async delete(key: string): Promise<void> {
    if (this.deleteFailuresFor.has(key)) {
      throw new Error(`simulated delete failure for ${key}`);
    }
    this.deleted.push(key);
  }
}
