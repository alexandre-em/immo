import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../shared/result';
import { Property, TagSentiment } from '../domain/property.entity';
import {
  InvalidPropertyFieldError,
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import {
  PROPERTIES_REPOSITORY,
  PropertiesRepository,
} from '../domain/properties-repository.port';

export interface AddPropertyTagInput {
  userId: string;
  propertyId: string;
  label: string;
  sentiment: TagSentiment;
}

export interface AddPropertyTagOutput {
  property: Property;
}

type AddTagResult = Result<
  AddPropertyTagOutput,
  PropertyNotFoundError | PropertyOwnershipError | InvalidPropertyFieldError
>;

/**
 * Same "no framework concept in here" rule as the other property use cases —
 * this only talks to the PropertiesRepository port.
 */
@Injectable()
export class AddPropertyTagUseCase {
  constructor(
    @Inject(PROPERTIES_REPOSITORY)
    private readonly repository: PropertiesRepository,
  ) {}

  async execute(input: AddPropertyTagInput): Promise<AddTagResult> {
    const property = await this.repository.findById(input.propertyId);
    if (!property) {
      return Result.fail(new PropertyNotFoundError(input.propertyId));
    }
    if (property.userId !== input.userId) {
      return Result.fail(
        new PropertyOwnershipError(input.propertyId, input.userId),
      );
    }

    const updated = property.withTagAdded(
      randomUUID(),
      input.label,
      input.sentiment,
    );
    if (!updated.ok) {
      return Result.fail(updated.error);
    }

    await this.repository.save(updated.value);

    return Result.ok({ property: updated.value });
  }
}
