import { DomainError } from '../../../shared/domain-error';

export class InvalidEntitlementTypeError extends DomainError {
  readonly code = 'INVALID_ENTITLEMENT_TYPE';

  constructor(public readonly type: string) {
    super(`Unknown entitlement type: ${type}`);
  }
}
