import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../shared/result';
import {
  FILE_STORAGE,
  FileStoragePort,
} from '../../../shared/storage/file-storage.port';
import { Property } from '../domain/property.entity';
import {
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import {
  PROPERTIES_REPOSITORY,
  PropertiesRepository,
} from '../domain/properties-repository.port';

export interface UploadPropertyPhotoInput {
  userId: string;
  propertyId: string;
  file: { buffer: Buffer; mimetype: string };
}

export interface UploadPropertyPhotoOutput {
  property: Property;
}

type UploadResult = Result<
  UploadPropertyPhotoOutput,
  PropertyNotFoundError | PropertyOwnershipError
>;

/**
 * Visit photos are unstructured — unlike documents there's no checklist entry
 * to match against, each upload just appends a new photo.
 */
@Injectable()
export class UploadPropertyPhotoUseCase {
  constructor(
    @Inject(PROPERTIES_REPOSITORY)
    private readonly repository: PropertiesRepository,
    @Inject(FILE_STORAGE)
    private readonly storage: FileStoragePort,
  ) {}

  async execute(input: UploadPropertyPhotoInput): Promise<UploadResult> {
    const property = await this.repository.findById(input.propertyId);
    if (!property) {
      return Result.fail(new PropertyNotFoundError(input.propertyId));
    }
    if (property.userId !== input.userId) {
      return Result.fail(
        new PropertyOwnershipError(input.propertyId, input.userId),
      );
    }

    const key = `properties/${property.id}/photos/${randomUUID()}`;
    const { url } = await this.storage.upload({
      key,
      body: input.file.buffer,
      contentType: input.file.mimetype,
    });

    const updated = property.withPhotoAdded(url);
    await this.repository.save(updated);

    return Result.ok({ property: updated });
  }
}
