import { CanActivate, ForbiddenException, Injectable } from '@nestjs/common';

/**
 * Blocks direct client-side credit/entitlement grants in production.
 * Only verified store receipts (`POST /iap/verify`) should grant in prod.
 */
@Injectable()
export class DevOnlyGrantsGuard implements CanActivate {
  canActivate(): boolean {
    if (
      process.env.NODE_ENV === 'test' ||
      process.env.ALLOW_DEV_GRANTS === 'true'
    ) {
      return true;
    }
    throw new ForbiddenException(
      'Direct grants are disabled in production; use POST /iap/verify',
    );
  }
}
