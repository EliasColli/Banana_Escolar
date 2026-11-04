import { AskAssistantUseCase } from './ask-assistant.use-case';
import { ReportRecord } from '../../reports/domain/report.types';

const report: ReportRecord = {
  id: 1,
  folio: 'REP-2026-00001',
  usuarioId: 10,
  categoriaId: 1,
  tecnicoId: 5,
  descripcion: 'Fuga de agua en el baño',
  ubicacion: 'Edificio A',
  prioridad: 'alta',
  estado: 'en_proceso',
  creadoEn: new Date('2026-10-01T10:00:00Z'),
  asignadoEn: null,
  categoria: { id: 1, nombre: 'Plomería' },
  tecnico: { id: 5, nombre: 'Técnico Uno' },
  solucion: null,
  adjuntos: [],
};

function build(match: unknown = null) {
  const faqRepo = {
    match: jest.fn().mockResolvedValue(match),
    listActive: jest.fn().mockResolvedValue([]),
    recordQuery: jest.fn().mockResolvedValue(undefined),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    deactivate: jest.fn(),
    unanswered: jest.fn(),
  };
  const reports = { findByFolio: jest.fn().mockResolvedValue(report) };
  const classifier = { classify: jest.fn().mockResolvedValue(null) };
  const config = { get: () => 1 };
  const useCase = new AskAssistantUseCase(
    faqRepo as never,
    reports as never,
    classifier as never,
    config as never,
  );
  return { useCase, faqRepo, reports, classifier };
}

describe('AskAssistantUseCase', () => {
  it('responde una FAQ aprobada por FULLTEXT', async () => {
    const { useCase, faqRepo } = build({
      entry: {
        id: 4,
        pregunta: '¿Cómo adjunto una foto?',
        respuesta: 'Usa la sección Fotografía del detalle.',
        palabrasClave: 'foto',
        orden: 1,
        activo: true,
        creadoEn: new Date(),
        actualizadoEn: new Date(),
      },
      score: 3.2,
    });

    const answer = await useCase.execute({ id: 10, rol: 'USUARIO' }, '¿cómo subo una foto?');
    expect(answer.type).toBe('faq');
    expect(answer.faqId).toBe(4);
    expect(faqRepo.recordQuery).toHaveBeenCalledWith(
      expect.objectContaining({ tipo: 'faq', faqId: 4 }),
    );
  });

  it('devuelve no_match y sugiere crear reporte', async () => {
    const { useCase, faqRepo } = build(null);
    const answer = await useCase.execute({ id: 10, rol: 'USUARIO' }, 'pregunta desconocida');
    expect(answer.type).toBe('no_match');
    expect(answer.suggestedAction).toBe('create_report');
    expect(faqRepo.recordQuery).toHaveBeenCalledWith(
      expect.objectContaining({ tipo: 'no_match' }),
    );
  });

  it('permite consultar el estado de un folio propio', async () => {
    const { useCase, faqRepo } = build(null);
    const answer = await useCase.execute({ id: 10, rol: 'USUARIO' }, 'REP-2026-00001');
    expect(answer.type).toBe('report_status');
    expect(answer.answer).toContain('en proceso');
    expect(faqRepo.recordQuery).toHaveBeenCalledWith(
      expect.objectContaining({ tipo: 'report_status', textoPregunta: null }),
    );
  });

  it('no revela reportes ajenos y responde igual que un folio inexistente', async () => {
    const { useCase } = build(null);
    const answer = await useCase.execute({ id: 11, rol: 'USUARIO' }, 'REP-2026-00001');
    expect(answer.type).toBe('no_match');
    expect(answer.answer).toContain('No encontré un reporte con ese folio');
  });
});
