import { Property } from '../domain/property.entity';
import { PropertiesRepository } from '../domain/properties-repository.port';

/** In-memory test double — no persistence semantics beyond the port's contract. */
export class FakePropertiesRepository implements PropertiesRepository {
  public saved: Property[] = [];

  async countByOwner(userId: string): Promise<number> {
    return this.saved.filter((p) => p.userId === userId).length;
  }

  async save(property: Property): Promise<void> {
    this.saved.push(property);
  }
}
