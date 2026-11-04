import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { REPORT_EVENTS, ReportEventData } from './webhook-events';
import { WebhookDispatcherService } from './webhook-dispatcher.service';

@Injectable()
export class ReportEventsListener {
  private readonly logger = new Logger(ReportEventsListener.name);

  constructor(private readonly dispatcher: WebhookDispatcherService) {}

  @OnEvent(REPORT_EVENTS.CREATED, { async: true })
  onCreated(data: ReportEventData): void {
    this.send(REPORT_EVENTS.CREATED, data);
  }

  @OnEvent(REPORT_EVENTS.ASSIGNED, { async: true })
  onAssigned(data: ReportEventData): void {
    this.send(REPORT_EVENTS.ASSIGNED, data);
  }

  @OnEvent(REPORT_EVENTS.STATUS_CHANGED, { async: true })
  onStatusChanged(data: ReportEventData): void {
    this.send(REPORT_EVENTS.STATUS_CHANGED, data);
  }

  @OnEvent(REPORT_EVENTS.COMPLETED, { async: true })
  onCompleted(data: ReportEventData): void {
    this.send(REPORT_EVENTS.COMPLETED, data);
  }

  private send(event: Parameters<WebhookDispatcherService['dispatch']>[0], data: ReportEventData): void {
    void this.dispatcher.dispatch(event, data).catch((error: unknown) => {
      this.logger.warn(
        `No se pudo despachar ${event}: ${error instanceof Error ? error.message : String(error)}`,
      );
    });
  }
}
