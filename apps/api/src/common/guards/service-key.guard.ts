import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { timingSafeEqual } from 'node:crypto';
import { AuthUser } from '../decorators/current-user.decorator';
import { SERVICE_KEY_ALLOWED } from '../decorators/service-key.decorator';

interface ServiceRequest {
  method: string;
  headers: Record<string, string | string[] | undefined>;
  user?: AuthUser;
}

/**
 * Autenticación de solo lectura para n8n mediante X-Service-Key.
 * No reemplaza al JWT: únicamente actúa en rutas marcadas con @ServiceKeyAllowed().
 */
@Injectable()
export class ServiceKeyGuard implements CanActivate {
  private readonly expectedKey: string;

  constructor(
    private readonly reflector: Reflector,
    private readonly configService: ConfigService,
  ) {
    this.expectedKey = this.configService.get<string>('webhooks.serviceKey') ?? '';
  }

  canActivate(context: ExecutionContext): boolean {
    const allowed = this.reflector.getAllAndOverride<boolean>(SERVICE_KEY_ALLOWED, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!allowed) return true;

    const request = context.switchToHttp().getRequest<ServiceRequest>();
    const rawHeader = request.headers['x-service-key'];
    const provided = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
    // Sin cabecera, la ruta sigue el flujo JWT normal.
    if (!provided) return true;

    if (request.method.toUpperCase() !== 'GET') {
      throw new ForbiddenException('La service key solo permite lecturas GET.');
    }
    if (!this.expectedKey || !this.safeEqual(provided, this.expectedKey)) {
      throw new UnauthorizedException('Service key inválida.');
    }

    request.user = {
      id: 0,
      nombre: 'n8n (solo lectura)',
      correo: 'service@banana.local',
      rol: Role.ADMIN,
    };
    return true;
  }

  private safeEqual(left: string, right: string): boolean {
    const leftBuffer = Buffer.from(left);
    const rightBuffer = Buffer.from(right);
    if (leftBuffer.length !== rightBuffer.length) return false;
    return timingSafeEqual(leftBuffer, rightBuffer);
  }
}
