import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../shared/result';
import {
  FILE_STORAGE,
  FileStoragePort,
} from '../../../shared/storage/file-storage.port';
import {
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import {
  PROPERTIES_REPOSITORY,
  PropertiesRepository,
} from '../domain/properties-repository.port';

export interface DeletePropertyInput {
  userId: string;
  propertyId: string;
}

export interface DeletePropertyOutput {
  /**
   * Storage keys that failed to delete. Non-empty means the DB row is gone
   * (the user's data deletion request completed) but some blobs are orphaned
   * in the bucket — log/alert on this for manual or scheduled cleanup, don't
   * treat it as a failed operation.
   */
  failedFileDeletions: string[];
}

type DeleteResult = Result<
  DeletePropertyOutput,
  PropertyNotFoundError | PropertyOwnershipError
>;

/**
 * Hard delete: removes every file this property references from storage,
 * then removes the row itself. Used by the "user deletes their data" flow.
 */
@Injectable()
export class DeletePropertyUseCase {
  constructor(
    @Inject(PROPERTIES_REPOSITORY)
    private readonly repository: PropertiesRepository,
    @Inject(FILE_STORAGE)
    private readonly storage: FileStoragePort,
  ) {}

  async execute(input: DeletePropertyInput): Promise<DeleteResult> {
    // Not the plain findById: a property the owner already soft-deleted must
    // still be reachable here, or erasure requests could never finish it off.
    const property = await this.repository.findByIdIncludingDeleted(
      input.propertyId,
    );
    if (!property) {
      return Result.fail(new PropertyNotFoundError(input.propertyId));
    }
    if (property.userId !== input.userId) {
      return Result.fail(
        new PropertyOwnershipError(input.propertyId, input.userId),
      );
    }

    const fileKeys = [
      ...property.documents
        .filter((doc) => doc.fileKey !== undefined)
        .map((doc) => doc.fileKey as string),
      ...property.photos,
    ];

    // One failed S3 delete must not stop the others from being attempted, and
    // must not block deleting the DB row below — that row is the part of
    // "the user's data" this operation is actually required to remove.
    const outcomes = await Promise.allSettled(
      fileKeys.map((key) => this.storage.delete(key)),
    );
    const failedFileDeletions = fileKeys.filter(
      (_, i) => outcomes[i]?.status === 'rejected',
    );

    await this.repository.deleteById(property.id);

    return Result.ok({ failedFileDeletions });
  }
}
