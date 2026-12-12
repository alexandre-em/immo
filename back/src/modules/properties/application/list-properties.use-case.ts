import { Inject, Injectable } from '@nestjs/common';
import {
  PROPERTIES_REPOSITORY,
  PropertiesRepository,
} from '../domain/properties-repository.port';
import { Property } from '../domain/property.entity';

export interface ListPropertiesInput {
  userId: string;
}

export interface ListPropertiesResult {
  ok: true;
  value: { properties: Property[] };
}

@Injectable()
export class ListPropertiesUseCase {
  constructor(
    @Inject(PROPERTIES_REPOSITORY)
    private readonly repository: PropertiesRepository,
  ) {}

  async execute(input: ListPropertiesInput): Promise<ListPropertiesResult> {
    const properties = await this.repository.findByUserId(input.userId);
    return { ok: true, value: { properties } };
  }
}
