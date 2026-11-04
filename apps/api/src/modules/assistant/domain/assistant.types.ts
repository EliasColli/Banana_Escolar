export type AssistantAnswerType = 'faq' | 'report_status' | 'no_match';
export type AssistantQueryKind = 'faq' | 'report_status' | 'no_match';

export interface FaqEntryView {
  id: number;
  pregunta: string;
  respuesta: string;
  palabrasClave: string | null;
  orden: number;
  activo: boolean;
  creadoEn: Date;
  actualizadoEn: Date;
}

export interface FaqMatch {
  entry: FaqEntryView;
  score: number;
}

export interface CreateFaqData {
  pregunta: string;
  respuesta: string;
  palabrasClave?: string | null;
  orden?: number;
}

export type UpdateFaqData = Partial<CreateFaqData> & { activo?: boolean };

export interface AssistantAnswer {
  type: AssistantAnswerType;
  answer: string;
  faqId: number | null;
  suggestedAction: 'create_report' | null;
}

export interface RecordQueryData {
  usuarioId: number;
  textoPregunta: string | null;
  tipo: AssistantQueryKind;
  faqId?: number | null;
}

export interface UnansweredQuestion {
  text: string;
  count: number;
  lastAt: Date | null;
}

export interface FaqRepository {
  listActive(): Promise<FaqEntryView[]>;
  match(message: string): Promise<FaqMatch | null>;
  findById(id: number): Promise<FaqEntryView | null>;
  create(data: CreateFaqData): Promise<FaqEntryView>;
  update(id: number, data: UpdateFaqData): Promise<FaqEntryView>;
  deactivate(id: number): Promise<void>;
  recordQuery(data: RecordQueryData): Promise<void>;
  unanswered(limit?: number): Promise<UnansweredQuestion[]>;
}
