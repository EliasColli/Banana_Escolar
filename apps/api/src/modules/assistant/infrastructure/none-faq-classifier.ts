import { Injectable, Logger } from '@nestjs/common';
import { FaqClassifier } from '../domain/faq.repository';
import { FaqEntryView } from '../domain/assistant.types';

/**
 * Nivel 11a: sin IA. Siempre devuelve null y deja que el matcher FULLTEXT
 * decida. Un adaptador 11b puede sustituir este provider sin tocar el caso de uso.
 */
@Injectable()
export class NoneFaqClassifier implements FaqClassifier {
  private readonly logger = new Logger(NoneFaqClassifier.name);

  async classify(
    _message: string,
    _faqs: Array<Pick<FaqEntryView, 'id' | 'pregunta'>>,
  ): Promise<number | null> {
    this.logger.debug('Clasificador IA desactivado; se usa FULLTEXT.');
    return null;
  }
}
