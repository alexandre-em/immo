import { DomainError } from './domain-error';

export type Result<T, E extends DomainError = DomainError> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export const Result = {
  ok<T>(value: T): Result<T, never> {
    return { ok: true, value };
  },
  fail<E extends DomainError>(error: E): Result<never, E> {
    return { ok: false, error };
  },
};
