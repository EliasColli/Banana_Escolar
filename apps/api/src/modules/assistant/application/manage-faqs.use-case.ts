import { Injectable, NotFoundException } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { FAQ_REPOSITORY } from '../domain/faq.repository';
import {
  CreateFaqData,
  FaqEntryView,
  FaqRepository,
  UnansweredQuestion,
  UpdateFaqData,
} from '../domain/assistant.types';

@Injectable()
export class ManageFaqsUseCase {
  constructor(@Inject(FAQ_REPOSITORY) private readonly faqs: FaqRepository) {}

  listActive(): Promise<FaqEntryView[]> {
    return this.faqs.listActive();
  }

  async create(data: CreateFaqData): Promise<FaqEntryView> {
    return this.faqs.create({
      ...data,
      pregunta: data.pregunta.trim(),
      respuesta: data.respuesta.trim(),
      palabrasClave: data.palabrasClave?.trim() || null,
    });
  }

  async update(id: number, data: UpdateFaqData): Promise<FaqEntryView> {
    const existing = await this.faqs.findById(id);
    if (!existing) throw new NotFoundException('FAQ no encontrada.');
    return this.faqs.update(id, {
      ...data,
      ...(data.pregunta !== undefined ? { pregunta: data.pregunta.trim() } : {}),
      ...(data.respuesta !== undefined ? { respuesta: data.respuesta.trim() } : {}),
      ...(data.palabrasClave !== undefined
        ? { palabrasClave: data.palabrasClave?.trim() || null }
        : {}),
    });
  }

  async deactivate(id: number): Promise<void> {
    const existing = await this.faqs.findById(id);
    if (!existing) throw new NotFoundException('FAQ no encontrada.');
    await this.faqs.deactivate(id);
  }

  unanswered(limit?: number): Promise<UnansweredQuestion[]> {
    return this.faqs.unanswered(limit);
  }
}
