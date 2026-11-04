import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Actor } from '../../reports/domain/report.types';
import { canViewReport } from '../../reports/domain/report.rules';
import { REPORT_REPOSITORY } from '../../reports/domain/report.repository';
import { ReportRepository } from '../../reports/domain/report.types';
import { FAQ_CLASSIFIER, FAQ_REPOSITORY, FaqClassifier } from '../domain/faq.repository';
import {
  AssistantAnswer,
  FaqEntryView,
  FaqRepository,
} from '../domain/assistant.types';

const FOLIO_REGEX = /\bREP-\d{4}-\d{5,7}\b/i;

const STATUS_LABELS: Record<string, string> = {
  pendiente: 'pendiente',
  en_proceso: 'en proceso',
  completado: 'completado',
};

const NO_MATCH_ANSWER =
  'No encontré una respuesta aprobada para esa pregunta. Puedes intentar con otra frase o crear un reporte para que el equipo te atienda.';
const NOT_FOUND_ANSWER =
  'No encontré un reporte con ese folio a tu nombre. Verifica el folio o consulta tus reportes.';

@Injectable()
export class AskAssistantUseCase {
  private readonly threshold: number;

  constructor(
    @Inject(FAQ_REPOSITORY) private readonly faqs: FaqRepository,
    @Inject(REPORT_REPOSITORY) private readonly reports: ReportRepository,
    @Inject(FAQ_CLASSIFIER) private readonly classifier: FaqClassifier,
    configService: ConfigService,
  ) {
    this.threshold = configService.get<number>('assistant.matchThreshold') ?? 1;
  }

  async execute(actor: Actor, rawMessage: string): Promise<AssistantAnswer> {
    const message = rawMessage.trim();
    const folioMatch = FOLIO_REGEX.exec(message);

    if (folioMatch) {
      return this.answerReportStatus(actor, folioMatch[0].toUpperCase());
    }

    const match = await this.faqs.match(message);
    if (match && match.score >= this.threshold) {
      return this.answerFaq(actor, match.entry, message);
    }

    // Nivel 11b opcional: solo elige un id de la lista aprobada.
    if (this.classifier) {
      const active = await this.faqs.listActive();
      const faqId = await this.classifier.classify(
        message,
        active.map((entry) => ({ id: entry.id, pregunta: entry.pregunta })),
      );
      const selected = faqId ? active.find((entry) => entry.id === faqId) : undefined;
      if (selected) {
        return this.answerFaq(actor, selected, message);
      }
    }

    await this.faqs.recordQuery({
      usuarioId: actor.id,
      textoPregunta: message.slice(0, 300),
      tipo: 'no_match',
    });

    return {
      type: 'no_match',
      answer: NO_MATCH_ANSWER,
      faqId: null,
      suggestedAction: 'create_report',
    };
  }

  private async answerFaq(
    actor: Actor,
    entry: FaqEntryView,
    message: string,
  ): Promise<AssistantAnswer> {
    await this.faqs.recordQuery({
      usuarioId: actor.id,
      textoPregunta: message.slice(0, 300),
      tipo: 'faq',
      faqId: entry.id,
    });
    return {
      type: 'faq',
      answer: entry.respuesta,
      faqId: entry.id,
      suggestedAction: null,
    };
  }

  private async answerReportStatus(actor: Actor, folio: string): Promise<AssistantAnswer> {
    const report = await this.reports.findByFolio(folio);
    const allowed = report ? canViewReport(actor, report) : { ok: false };

    // Se registra únicamente el tipo; no se persiste el folio consultado.
    await this.faqs.recordQuery({
      usuarioId: actor.id,
      textoPregunta: null,
      tipo: 'report_status',
    });

    if (!report || !allowed.ok) {
      return {
        type: 'no_match',
        answer: NOT_FOUND_ANSWER,
        faqId: null,
        suggestedAction: 'create_report',
      };
    }

    const createdAt = report.creadoEn.toISOString().slice(0, 10);
    const technician = report.tecnico?.nombre ?? 'sin técnico asignado';
    const lines = [
      `Tu reporte ${report.folio} está ${STATUS_LABELS[report.estado] ?? report.estado}.`,
      `Categoría: ${report.categoria?.nombre ?? 'sin categoría'}. Prioridad: ${report.prioridad}.`,
      `Técnico: ${technician}. Creado: ${createdAt}.`,
    ];
    if (report.solucion) {
      lines.push(`Solución: ${report.solucion.descripcion}`);
    }

    return {
      type: 'report_status',
      answer: lines.join(' '),
      faqId: null,
      suggestedAction: null,
    };
  }
}
