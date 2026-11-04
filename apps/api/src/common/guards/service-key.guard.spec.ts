import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { ServiceKeyGuard } from './service-key.guard';

function context(method: string, key?: string) {
  const request = {
    method,
    headers: key ? { 'x-service-key': key } : {},
    user: undefined as unknown,
  };
  return {
    request,
    ctx: {
      switchToHttp: () => ({ getRequest: () => request }),
      getHandler: () => undefined,
      getClass: () => undefined,
    } as unknown as ExecutionContext,
  };
}

describe('ServiceKeyGuard', () => {
  const key = 'service-key-de-prueba-1234567890';
  const reflector = { getAllAndOverride: () => true } as unknown as Reflector;
  const config = { get: () => key } as unknown as ConfigService;
  const guard = new ServiceKeyGuard(reflector, config);

  it('permite GET con clave válida y crea un principal de solo lectura', () => {
    const { ctx, request } = context('GET', key);
    expect(guard.canActivate(ctx)).toBe(true);
    expect(request.user).toMatchObject({ id: 0, rol: 'ADMIN' });
  });

  it('permite el flujo JWT normal cuando no hay service key', () => {
    const { ctx } = context('GET');
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('rechaza POST con service key', () => {
    const { ctx } = context('POST', key);
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('rechaza una clave inválida', () => {
    const { ctx } = context('GET', 'incorrecta');
    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });
});
