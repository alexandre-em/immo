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

export interface GetPropertyInput {
  userId: string;
  propertyId: string;
}

export interface GetPropertyOutput {
  property: Property;
}

type GetResult = Result<
  GetPropertyOutput,
  PropertyNotFoundError | PropertyOwnershipError
>;

/**
 * Returns the raw domain entity — documents[].fileKey and photos[] are still
 * storage keys here, not usable URLs. Resolving them to presigned URLs is a
 * presentation concern (see interface/property-response.mapper.ts), not this
 * use case's job.
 */
@Injectable()
export class GetPropertyUseCase {
  constructor(
    @Inject(PROPERTIES_REPOSITORY)
    private readonly repository: PropertiesRepository,
  ) {}

  async execute(input: GetPropertyInput): Promise<GetResult> {
    const property = await this.repository.findById(input.propertyId);
    if (!property) {
      return Result.fail(new PropertyNotFoundError(input.propertyId));
    }
    if (property.userId !== input.userId) {
      return Result.fail(
        new PropertyOwnershipError(input.propertyId, input.userId),
      );
    }

    return Result.ok({ property });
  }
}
