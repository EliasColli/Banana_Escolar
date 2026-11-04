import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { ReportEventData, ReportEventName, WebhookPayload } from './webhook-events';
import { signWebhookPayload } from './webhook-signer';

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Envía eventos a n8n. Nunca lanza excepciones: si n8n está apagado, la API
 * sigue funcionando y solo se registra el fallo.
 */
@Injectable()
export class WebhookDispatcherService {
  private readonly logger = new Logger(WebhookDispatcherService.name);
  private readonly url: string;
  private readonly secret: string;
  private readonly timeoutMs: number;
  private readonly maxRetries: number;

  constructor(configService: ConfigService) {
    this.url = configService.get<string>('webhooks.url') ?? '';
    this.secret = configService.get<string>('webhooks.secret') ?? '';
    this.timeoutMs = configService.get<number>('webhooks.timeoutMs') ?? 5000;
    this.maxRetries = configService.get<number>('webhooks.maxRetries') ?? 3;
  }

  get enabled(): boolean {
    return Boolean(this.url && this.secret);
  }

  async dispatch(event: ReportEventName, data: ReportEventData): Promise<void> {
    if (!this.enabled) return;

    const payload: WebhookPayload = {
      event,
      deliveryId: randomUUID(),
      occurredAt: new Date().toISOString(),
      data,
    };
    const body = JSON.stringify(payload);
    const signature = signWebhookPayload(this.secret, body);

    for (let attempt = 0; attempt <= this.maxRetries; attempt += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        const response = await fetch(this.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Banana-Event': event,
            'X-Banana-Delivery': payload.deliveryId,
            'X-Banana-Signature': signature,
          },
          body,
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        this.logger.log(`Webhook ${event} entregado (${payload.deliveryId}).`);
        return;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (attempt >= this.maxRetries) {
          this.logger.warn(
            `Webhook ${event} falló tras ${this.maxRetries + 1} intentos: ${message}`,
          );
          return;
        }
        await sleep(250 * 2 ** attempt);
      } finally {
        clearTimeout(timer);
      }
    }
  }
}
