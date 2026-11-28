import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../shared/result';
import {
  DpeGrade,
  Property,
  PropertyKind,
  TransactionType,
} from '../domain/property.entity';
import { InvalidPropertyFieldError } from '../domain/properties.errors';
import {
  PROPERTIES_REPOSITORY,
  PropertiesRepository,
} from '../domain/properties-repository.port';

export interface CreatePropertyInput {
  userId: string;
  address: string;
  postalCode?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  kind: PropertyKind;
  transaction: TransactionType;
  price: number;
  surface: number;
  rooms: number;
  floor?: number;
  chargesMonthly?: number;
  dpe?: DpeGrade;
  contact?: string;
  listingUrl?: string;
}

export interface CreatePropertyOutput {
  property: Property;
}

type CreateResult = Result<CreatePropertyOutput, InvalidPropertyFieldError>;

/**
 * @Injectable is a lightweight DI hook, not a framework dependency: this use case
 * has no HTTP/Nest concept in it and only talks to the PropertiesRepository port.
 */
@Injectable()
export class CreatePropertyUseCase {
  constructor(
    @Inject(PROPERTIES_REPOSITORY)
    private readonly repository: PropertiesRepository,
  ) {}

  async execute(input: CreatePropertyInput): Promise<CreateResult> {
    const manualRank = await this.repository.countByOwner(input.userId);

    const created = Property.create({
      id: randomUUID(),
      manualRank,
      ...input,
    });
    if (!created.ok) return created;

    await this.repository.save(created.value);

    return Result.ok({ property: created.value });
  }
}
