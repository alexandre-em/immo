import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../shared/result';
import { Property } from '../domain/property.entity';
import {
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import {
  PROPERTIES_REPOSITORY,
  PropertiesRepository,
} from '../domain/properties-repository.port';

export interface RemovePropertyTagInput {
  userId: string;
  propertyId: string;
  tagId: string;
}

export interface RemovePropertyTagOutput {
  property: Property;
}

type RemoveTagResult = Result<
  RemovePropertyTagOutput,
  PropertyNotFoundError | PropertyOwnershipError
>;

/**
 * Removing a tag id the property doesn't have is a no-op (see
 * Property.withTagRemoved) — this use case never fails on that, only on the
 * property itself not existing/not being owned by the caller.
 */
@Injectable()
export class RemovePropertyTagUseCase {
  constructor(
    @Inject(PROPERTIES_REPOSITORY)
    private readonly repository: PropertiesRepository,
  ) {}

  async execute(input: RemovePropertyTagInput): Promise<RemoveTagResult> {
    const property = await this.repository.findById(input.propertyId);
    if (!property) {
      return Result.fail(new PropertyNotFoundError(input.propertyId));
    }
    if (property.userId !== input.userId) {
      return Result.fail(
        new PropertyOwnershipError(input.propertyId, input.userId),
      );
    }

    const updated = property.withTagRemoved(input.tagId);
    await this.repository.save(updated);

    return Result.ok({ property: updated });
  }
}
