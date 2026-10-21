import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  const context = (role: Role) => ({
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({ getRequest: () => ({ user: { role } }) }),
  } as unknown as ExecutionContext);

  it('mengizinkan peran yang sesuai', () => {
    const reflector = { getAllAndOverride: () => [Role.ADMIN] } as unknown as Reflector;
    expect(new RolesGuard(reflector).canActivate(context(Role.ADMIN))).toBe(true);
  });

  it('menolak peran yang tidak sesuai', () => {
    const reflector = { getAllAndOverride: () => [Role.WAREHOUSE] } as unknown as Reflector;
    expect(new RolesGuard(reflector).canActivate(context(Role.CS))).toBe(false);
  });
});
