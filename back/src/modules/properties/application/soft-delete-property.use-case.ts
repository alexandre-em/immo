import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../shared/result';
import {
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import {
  PROPERTIES_REPOSITORY,
  PropertiesRepository,
} from '../domain/properties-repository.port';

export interface SoftDeletePropertyInput {
  userId: string;
  propertyId: string;
}

type SoftDeleteResult = Result<
  void,
  PropertyNotFoundError | PropertyOwnershipError
>;

/**
 * Recoverable "remove this from my list" — marks the property deleted
 * without touching its files or the row. Never call this from an account
 * data-deletion flow; that's DeletePropertyUseCase's job.
 *
 * Uses the same (soft-delete-filtered) findById as everything else, so an
 * already soft-deleted property fails with PropertyNotFoundError here too —
 * re-soft-deleting isn't a distinct success case, it's just "not found".
 */
@Injectable()
export class SoftDeletePropertyUseCase {
  constructor(
    @Inject(PROPERTIES_REPOSITORY)
    private readonly repository: PropertiesRepository,
  ) {}

  async execute(input: SoftDeletePropertyInput): Promise<SoftDeleteResult> {
    const property = await this.repository.findById(input.propertyId);
    if (!property) {
      return Result.fail(new PropertyNotFoundError(input.propertyId));
    }
    if (property.userId !== input.userId) {
      return Result.fail(
        new PropertyOwnershipError(input.propertyId, input.userId),
      );
    }

    await this.repository.save(property.withSoftDeleted());

    return Result.ok(undefined);
  }
}
