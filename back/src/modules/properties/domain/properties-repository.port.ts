import { Property } from './property.entity';

/** DI token — bound to the Mongo adapter in infrastructure, consumed as this interface everywhere else. */
export const PROPERTIES_REPOSITORY = Symbol('PROPERTIES_REPOSITORY');

export interface PropertiesRepository {
  /** Used to assign a new property's manualRank at the end of the owner's list. */
  countByOwner(userId: string): Promise<number>;

  save(property: Property): Promise<void>;
}
