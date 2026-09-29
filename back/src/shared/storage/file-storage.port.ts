/** DI token — bound to the S3 adapter in infrastructure, consumed as this interface everywhere else. */
export const FILE_STORAGE = Symbol('FILE_STORAGE');

export interface UploadFileInput {
  /** Storage key/path, e.g. `properties/<id>/documents/<docId>`. Caller owns the naming scheme. */
  key: string;
  body: Buffer;
  contentType: string;
}

export interface UploadFileOutput {
  key: string;
  url: string;
}

/**
 * Cross-module port: any module that needs to store an uploaded file (property
 * documents, property photos, ...) depends on this interface only — never on
 * `@aws-sdk/client-s3` directly. Lives in `shared/` because it's a generic
 * infrastructure concern, not owned by any one module's business domain.
 */
export interface FileStoragePort {
  upload(input: UploadFileInput): Promise<UploadFileOutput>;

  /**
   * Resolves a stored key to a time-limited, directly-usable URL. Callers
   * (property responses, ...) must never hand a raw storage key to a client —
   * always go through this first.
   */
  getUrl(key: string): Promise<string>;

  /** Permanently removes the object. Used by hard-delete flows (user data deletion). */
  delete(key: string): Promise<void>;
}
