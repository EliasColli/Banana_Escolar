import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { canChangeStatus } from '../domain/report.rules';
import { Actor, ReportRecord, ReportRepository, ReportStatus } from '../domain/report.types';
import { REPORT_REPOSITORY } from '../domain/report.repository';
import { REPORT_EVENTS } from '../../../integrations/webhooks/webhook-events';
import { toReportEventData } from './report-event.mapper';

@Injectable()
export class ChangeStatusUseCase {
  constructor(
    @Inject(REPORT_REPOSITORY) private readonly repository: ReportRepository,
    private readonly events: EventEmitter2,
  ) {}

  async execute(actor: Actor, reportId: number, target: ReportStatus): Promise<ReportRecord> {
    if (target === 'completado') {
      throw new ForbiddenException(
        'Para completar un reporte registra la solución con POST /reports/:id/solution.',
      );
    }

    const report = await this.repository.findById(reportId);
    if (!report) throw new NotFoundException('Reporte no encontrado.');

    const allowed = canChangeStatus(actor, report, target);
    if (!allowed.ok) throw new ForbiddenException(allowed.reason);

    const updated = await this.repository.changeStatus(reportId, target);
    this.events.emit(REPORT_EVENTS.STATUS_CHANGED, toReportEventData(updated));
    return updated;
  }
}
