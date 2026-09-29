import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../shared/result';
import {
  FILE_STORAGE,
  FileStoragePort,
} from '../../../shared/storage/file-storage.port';
import { DocumentCategory, Property } from '../domain/property.entity';
import {
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import {
  PROPERTIES_REPOSITORY,
  PropertiesRepository,
} from '../domain/properties-repository.port';

export interface UploadPropertyDocumentInput {
  userId: string;
  propertyId: string;
  category: DocumentCategory;
  label: string;
  file: { buffer: Buffer; mimetype: string };
}

export interface UploadPropertyDocumentOutput {
  property: Property;
}

type UploadResult = Result<
  UploadPropertyDocumentOutput,
  PropertyNotFoundError | PropertyOwnershipError
>;

/**
 * Same "no framework concept in here" rule as CreatePropertyUseCase — this only
 * talks to the PropertiesRepository and FileStoragePort ports.
 */
@Injectable()
export class UploadPropertyDocumentUseCase {
  constructor(
    @Inject(PROPERTIES_REPOSITORY)
    private readonly repository: PropertiesRepository,
    @Inject(FILE_STORAGE)
    private readonly storage: FileStoragePort,
  ) {}

  async execute(input: UploadPropertyDocumentInput): Promise<UploadResult> {
    const property = await this.repository.findById(input.propertyId);
    if (!property) {
      return Result.fail(new PropertyNotFoundError(input.propertyId));
    }
    if (property.userId !== input.userId) {
      return Result.fail(
        new PropertyOwnershipError(input.propertyId, input.userId),
      );
    }

    // Reuse the existing checklist entry's id (if this category+label already
    // has one) so a re-upload replaces it instead of creating a duplicate.
    const documentId =
      property.documentIdFor(input.category, input.label) ?? randomUUID();
    const key = `properties/${property.id}/documents/${documentId}`;

    const { url } = await this.storage.upload({
      key,
      body: input.file.buffer,
      contentType: input.file.mimetype,
    });

    const updated = property.withDocumentReceived({
      id: documentId,
      category: input.category,
      label: input.label,
      fileKey: key,
      fileUrl: url,
    });
    await this.repository.save(updated);

    return Result.ok({ property: updated });
  }
}
