import {
  ExecutionContext,
  UnauthorizedException,
  createParamDecorator,
} from '@nestjs/common';
import { Request } from 'express';
import { verifyBearerToken } from '../../modules/auth/jwt-token.service';

/**
 * Extracts the authenticated userId from a signed Bearer JWT (`Authorization`).
 * In test environments (or when `ALLOW_LEGACY_USER_ID=true`), falls back to
 * `x-user-id` so legacy integration tests remain compatible.
 */
export const UserId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const authHeader = request.headers.authorization;
    if (authHeader) {
      return verifyBearerToken(authHeader);
    }

    const allowLegacyHeader =
      process.env.NODE_ENV === 'test' ||
      process.env.ALLOW_LEGACY_USER_ID === 'true';
    if (allowLegacyHeader) {
      const header = request.headers['x-user-id'];
      const userId = Array.isArray(header) ? header[0] : header;
      if (userId) {
        return userId;
      }
    }

    throw new UnauthorizedException('Missing Authorization Bearer token');
  },
);
