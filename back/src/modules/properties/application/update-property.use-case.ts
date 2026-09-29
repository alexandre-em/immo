import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../shared/result';
import { Property, PropertyUpdateProps } from '../domain/property.entity';
import {
  InvalidPropertyFieldError,
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import {
  PROPERTIES_REPOSITORY,
  PropertiesRepository,
} from '../domain/properties-repository.port';

export interface UpdatePropertyInput extends PropertyUpdateProps {
  userId: string;
  propertyId: string;
}

export interface UpdatePropertyOutput {
  property: Property;
}

type UpdateResult = Result<
  UpdatePropertyOutput,
  PropertyNotFoundError | PropertyOwnershipError | InvalidPropertyFieldError
>;

/**
 * Partial edit of a property's own scalar fields (see PropertyUpdateProps —
 * documents/photos/tags/manualRank have their own use cases, not this one).
 * Uses the same (soft-delete-filtered) findById as everything else, so a
 * soft-deleted property is "not found" here too.
 */
@Injectable()
export class UpdatePropertyUseCase {
  constructor(
    @Inject(PROPERTIES_REPOSITORY)
    private readonly repository: PropertiesRepository,
  ) {}

  async execute(input: UpdatePropertyInput): Promise<UpdateResult> {
    const { userId, propertyId, ...patch } = input;

    const property = await this.repository.findById(propertyId);
    if (!property) {
      return Result.fail(new PropertyNotFoundError(propertyId));
    }
    if (property.userId !== userId) {
      return Result.fail(new PropertyOwnershipError(propertyId, userId));
    }

    const updated = property.update(patch);
    if (!updated.ok) {
      return Result.fail(updated.error);
    }

    await this.repository.save(updated.value);

    return Result.ok({ property: updated.value });
  }
}
