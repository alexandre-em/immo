export abstract class Entity<Id> {
  protected constructor(public readonly id: Id) {}

  equals(other: Entity<Id>): boolean {
    return other instanceof Entity && other.id === this.id;
  }
}
