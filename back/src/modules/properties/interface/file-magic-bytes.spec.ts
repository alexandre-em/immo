import { BadRequestException } from '@nestjs/common';
import {
  assertValidFileMagicBytes,
  detectMimeFromMagicBytes,
} from './file-magic-bytes';

describe('file-magic-bytes', () => {
  const allowed = new Set([
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
  ]);

  it('detects PDF, JPEG, PNG and WebP signatures', () => {
    expect(detectMimeFromMagicBytes(Buffer.from('%PDF-1.7'))).toBe(
      'application/pdf',
    );
    expect(
      detectMimeFromMagicBytes(Buffer.from([0xff, 0xd8, 0xff, 0xe0])),
    ).toBe('image/jpeg');
    expect(
      detectMimeFromMagicBytes(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      ),
    ).toBe('image/png');
    expect(detectMimeFromMagicBytes(Buffer.from('RIFF1234WEBP'))).toBe(
      'image/webp',
    );
    expect(detectMimeFromMagicBytes(Buffer.from('<html><script>'))).toBeNull();
  });

  it('rejects spoofed mimetype or unknown signature', () => {
    expect(() =>
      assertValidFileMagicBytes(
        Buffer.from('<script>alert(1)</script>'),
        'image/jpeg',
        allowed,
      ),
    ).toThrow(BadRequestException);

    expect(() =>
      assertValidFileMagicBytes(Buffer.from('%PDF-1.7'), 'image/jpeg', allowed),
    ).toThrow(BadRequestException);

    expect(
      assertValidFileMagicBytes(
        Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
        'image/jpeg',
        allowed,
      ),
    ).toBe('image/jpeg');
  });
});
