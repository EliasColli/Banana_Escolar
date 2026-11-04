import { Module } from '@nestjs/common';
import { ReportEventsListener } from './report-events.listener';
import { WebhookDispatcherService } from './webhook-dispatcher.service';

@Module({
  providers: [WebhookDispatcherService, ReportEventsListener],
  exports: [WebhookDispatcherService],
})
export class WebhooksModule {}
