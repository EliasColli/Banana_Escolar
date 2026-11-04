import { FaqEntryView } from './assistant.types';

export const FAQ_REPOSITORY = Symbol('FAQ_REPOSITORY');
export const FAQ_CLASSIFIER = Symbol('FAQ_CLASSIFIER');

/** Adaptador opcional (nivel 11b). El adaptador por defecto devuelve null. */
export interface FaqClassifier {
  classify(message: string, faqs: Array<Pick<FaqEntryView, 'id' | 'pregunta'>>): Promise<number | null>;
}
