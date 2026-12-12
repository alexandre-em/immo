import { Property } from './property.entity';

/** DI token — bound to the Mongo adapter in infrastructure, consumed as this interface everywhere else. */
export const PROPERTIES_REPOSITORY = Symbol('PROPERTIES_REPOSITORY');

export interface PropertiesRepository {
  /** Used to assign a new property's manualRank at the end of the owner's list. */
  countByOwner(userId: string): Promise<number>;

  findByUserId(userId: string): Promise<Property[]>;

  /** Ownership is NOT checked here — callers compare `property.userId` themselves,
   * so a "not found" and a "not yours" can be told apart (404 vs 403). A
   * soft-deleted property is excluded — it behaves as not-found everywhere
   * this method is used, without every use case needing its own check. */
  findById(id: string): Promise<Property | null>;

  /** Same as `findById`, but also returns a soft-deleted property. Only
   * DeletePropertyUseCase should need this — permanent erasure must still
   * work on a property the owner already soft-deleted. */
  findByIdIncludingDeleted(id: string): Promise<Property | null>;

  save(property: Property): Promise<void>;

  /** Ownership is NOT checked here either — callers must verify via `findById` first. */
  deleteById(id: string): Promise<void>;
}
