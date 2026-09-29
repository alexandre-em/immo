import { DomainError } from '../../../shared/domain-error';

export class InvalidPropertyFieldError extends DomainError {
  readonly code = 'INVALID_PROPERTY_FIELD';

  constructor(
    public readonly field: string,
    message: string,
  ) {
    super(message);
  }
}

export class PropertyNotFoundError extends DomainError {
  readonly code = 'PROPERTY_NOT_FOUND';

  constructor(public readonly propertyId: string) {
    super(`Property ${propertyId} not found`);
  }
}

export class PropertyOwnershipError extends DomainError {
  readonly code = 'PROPERTY_NOT_OWNED';

  constructor(
    public readonly propertyId: string,
    public readonly userId: string,
  ) {
    super(`Property ${propertyId} is not owned by user ${userId}`);
  }
}
