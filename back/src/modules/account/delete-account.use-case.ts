import { Inject, Injectable } from '@nestjs/common';
import {
  PROPERTIES_REPOSITORY,
  type PropertiesRepository,
} from '../properties/domain/properties-repository.port';

@Injectable()
export class DeleteAccountUseCase {
  constructor(
    @Inject(PROPERTIES_REPOSITORY)
    private readonly propertiesRepository: PropertiesRepository,
  ) {}

  async execute(userId: string): Promise<{ deletedPropertiesCount: number }> {
    const properties = await this.propertiesRepository.findByUserId(userId);
    for (const property of properties) {
      await this.propertiesRepository.deleteById(property.id);
    }
    return { deletedPropertiesCount: properties.length };
  }
}
