import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthUser } from '../../../common/decorators/current-user.decorator';

/** Límite por usuario para /assistant/ask (en memoria; válido para un proceso). */
@Injectable()
export class AssistantRateLimitGuard implements CanActivate {
  private readonly limit: number;
  private readonly windowMs = 60_000;
  private readonly hits = new Map<number, number[]>();

  constructor(configService: ConfigService) {
    this.limit = configService.get<number>('assistant.rateLimitPerMinute') ?? 20;
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ user?: AuthUser }>();
    const userId = request.user?.id;
    if (!userId) return true;

    const now = Date.now();
    const recent = (this.hits.get(userId) ?? []).filter((time) => now - time < this.windowMs);
    if (recent.length >= this.limit) {
      throw new HttpException(
        'Demasiadas preguntas al asistente. Intenta de nuevo en un minuto.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    recent.push(now);
    this.hits.set(userId, recent);
    return true;
  }
}
