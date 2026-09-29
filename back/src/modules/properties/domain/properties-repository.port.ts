import { Property } from './property.entity';

/** DI token — bound to the Mongo adapter in infrastructure, consumed as this interface everywhere else. */
export const PROPERTIES_REPOSITORY = Symbol('PROPERTIES_REPOSITORY');

export interface PropertiesRepository {
  /** Used to assign a new property's manualRank at the end of the owner's list. */
  countByOwner(userId: string): Promise<number>;

  /** Ownership is NOT checked here — callers compare `property.userId` themselves,
   * so a "not found" and a "not yours" can be told apart (404 vs 403). */
  findById(id: string): Promise<Property | null>;

  save(property: Property): Promise<void>;

  /** Ownership is NOT checked here either — callers must verify via `findById` first. */
  deleteById(id: string): Promise<void>;
}
