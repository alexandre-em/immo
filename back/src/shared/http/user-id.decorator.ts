import {
  ExecutionContext,
  UnauthorizedException,
  createParamDecorator,
} from '@nestjs/common';
import { Request } from 'express';

/**
 * Trusts an `x-user-id` header as this app's permanent identity mechanism.
 * There is deliberately no login/signup system — the product choice is
 * frictionless use for people who don't want to create an account. The
 * mobile client generates a durable per-device id (iOS Keychain / Android
 * Auto Backup, survives reinstall) and sends it here.
 *
 * Kept as its own decorator (rather than inlined per controller) purely for
 * layering: application/domain code only ever sees a plain userId string,
 * never this header or the request object.
 *
 * Shared across modules (credits, properties, entitlements, ...) so there is
 * exactly one place this identity mechanism lives, not one per module.
 */
export const UserId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const header = request.headers['x-user-id'];
    const userId = Array.isArray(header) ? header[0] : header;
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }
    return userId;
  },
);
