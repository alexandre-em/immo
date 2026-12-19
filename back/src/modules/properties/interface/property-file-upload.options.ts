import { BadRequestException } from '@nestjs/common';
import type { Request } from 'express';

// Nest's own MulterOptions type (from @nestjs/platform-express) declares
// fileFilter's callback with this exact, single, non-overloaded signature —
// matching it precisely (rather than multer's own FileFilterCallback, which
// has an overload multer-options.interface.ts doesn't) is what makes this
// object literal structurally assignable where FileInterceptor expects it.
type FileFilterCallback = (error: Error | null, acceptFile: boolean) => void;

export const DOCUMENT_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);
export const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const MAX_DOCUMENT_SIZE_BYTES = 15 * 1024 * 1024;
const MAX_PHOTO_SIZE_BYTES = 10 * 1024 * 1024;

function fileFilterAllowing(allowed: Set<string>, description: string) {
  return (
    _req: Request,
    file: Express.Multer.File,
    callback: FileFilterCallback,
  ) => {
    if (!allowed.has(file.mimetype)) {
      callback(
        new BadRequestException(
          `Unsupported file type: ${file.mimetype}. Allowed: ${description}.`,
        ),
        false,
      );
      return;
    }
    callback(null, true);
  };
}

/** Property documents (PV AG, DPE, tax notices, ...): PDF or a photo of the paper document. */
export const documentUploadOptions = {
  limits: { fileSize: MAX_DOCUMENT_SIZE_BYTES },
  fileFilter: fileFilterAllowing(DOCUMENT_MIME_TYPES, 'PDF, JPEG, PNG, WebP'),
};

/** Visit photos: images only. */
export const photoUploadOptions = {
  limits: { fileSize: MAX_PHOTO_SIZE_BYTES },
  fileFilter: fileFilterAllowing(IMAGE_MIME_TYPES, 'JPEG, PNG, WebP'),
};
