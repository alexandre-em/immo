import { Property } from '../domain/property.entity';
import { PropertiesRepository } from '../domain/properties-repository.port';

/** In-memory test double — no persistence semantics beyond the port's contract. */
export class FakePropertiesRepository implements PropertiesRepository {
  public saved: Property[] = [];

  async countByOwner(userId: string): Promise<number> {
    return this.saved.filter((p) => p.userId === userId).length;
  }

  async findByUserId(userId: string): Promise<Property[]> {
    return this.saved.filter((p) => p.userId === userId && !p.deletedAt);
  }

  async findById(id: string): Promise<Property | null> {
    const found = this.saved.find((p) => p.id === id);
    return found && !found.deletedAt ? found : null;
  }

  async findByIdIncludingDeleted(id: string): Promise<Property | null> {
    return this.saved.find((p) => p.id === id) ?? null;
  }

  async save(property: Property): Promise<void> {
    const index = this.saved.findIndex((p) => p.id === property.id);
    if (index >= 0) {
      this.saved[index] = property;
    } else {
      this.saved.push(property);
    }
  }

  async deleteById(id: string): Promise<void> {
    this.saved = this.saved.filter((p) => p.id !== id);
  }
}
