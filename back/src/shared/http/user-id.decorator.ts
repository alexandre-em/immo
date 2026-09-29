import {
  ExecutionContext,
  UnauthorizedException,
  createParamDecorator,
} from '@nestjs/common';
import { Request } from 'express';

/**
 * TEMPORARY auth stand-in: trusts an `x-user-id` header until real Google/Apple
 * Sign-In is wired. This is the seam — swapping in real auth only ever touches
 * this interface layer; the application/domain layers just take a plain userId.
 *
 * Shared across modules (credits, properties, ...) so there is exactly one seam
 * to update, not one per module.
 */
export const UserId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const header = request.headers['x-user-id'];
    const userId = Array.isArray(header) ? header[0] : header;
    if (!userId) {
      throw new UnauthorizedException(
        'Missing x-user-id header (temporary auth stand-in)',
      );
    }
    return userId;
  },
);
