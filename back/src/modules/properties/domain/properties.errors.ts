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
