import { ReportEventData } from '../../../integrations/webhooks/webhook-events';
import { ReportRecord } from '../domain/report.types';

export function toReportEventData(report: ReportRecord): ReportEventData {
  return {
    reportId: report.id,
    folio: report.folio,
    status: report.estado,
    technicianId: report.tecnicoId,
    solutionId: report.solucion?.id,
  };
}
