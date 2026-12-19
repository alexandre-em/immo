import { ForbiddenException } from '@nestjs/common';
import { DevOnlyGrantsGuard } from './dev-only-grants.guard';

describe('DevOnlyGrantsGuard', () => {
  const originalEnv = process.env;

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('blocks direct grants in production when ALLOW_DEV_GRANTS is not true', () => {
    process.env = {
      ...originalEnv,
      NODE_ENV: 'production',
      ALLOW_DEV_GRANTS: 'false',
    };
    const guard = new DevOnlyGrantsGuard();
    expect(() => guard.canActivate()).toThrow(ForbiddenException);
  });

  it('allows direct grants in test environment', () => {
    process.env = { ...originalEnv, NODE_ENV: 'test' };
    const guard = new DevOnlyGrantsGuard();
    expect(guard.canActivate()).toBe(true);
  });
});
