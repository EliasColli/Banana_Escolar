export const REPORT_EVENTS = {
  CREATED: 'report.created',
  ASSIGNED: 'report.assigned',
  STATUS_CHANGED: 'report.status_changed',
  COMPLETED: 'report.completed',
} as const;

export type ReportEventName = (typeof REPORT_EVENTS)[keyof typeof REPORT_EVENTS];

export interface ReportEventData {
  reportId: number;
  folio: string;
  status: string;
  technicianId?: number | null;
  solutionId?: number;
}

export interface WebhookPayload {
  event: ReportEventName;
  deliveryId: string;
  occurredAt: string;
  data: ReportEventData;
}
