import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../database/prisma.service';
import {
  CreateFaqData,
  FaqEntryView,
  FaqMatch,
  FaqRepository,
  RecordQueryData,
  UnansweredQuestion,
  UpdateFaqData,
} from '../domain/assistant.types';

@Injectable()
export class PrismaFaqRepository implements FaqRepository {
  constructor(private readonly prisma: PrismaService) {}

  listActive(): Promise<FaqEntryView[]> {
    return this.prisma.faqEntry.findMany({
      where: { activo: true },
      orderBy: [{ orden: 'asc' }, { id: 'asc' }],
    });
  }

  async match(message: string): Promise<FaqMatch | null> {
    const rows = await this.prisma.$queryRaw<
      Array<{ id: number; score: string | number }>
    >(Prisma.sql`
      SELECT id, MATCH(pregunta, palabras_clave) AGAINST (${message} IN NATURAL LANGUAGE MODE) AS score
      FROM faq_entries
      WHERE activo = 1
        AND MATCH(pregunta, palabras_clave) AGAINST (${message} IN NATURAL LANGUAGE MODE)
      ORDER BY score DESC
      LIMIT 1
    `);

    const first = rows[0];
    if (!first) return null;
    const entry = await this.findById(Number(first.id));
    if (!entry) return null;
    return { entry, score: Number(first.score) };
  }

  findById(id: number): Promise<FaqEntryView | null> {
    return this.prisma.faqEntry.findUnique({ where: { id } });
  }

  create(data: CreateFaqData): Promise<FaqEntryView> {
    return this.prisma.faqEntry.create({
      data: {
        pregunta: data.pregunta,
        respuesta: data.respuesta,
        palabrasClave: data.palabrasClave ?? null,
        orden: data.orden ?? 0,
      },
    });
  }

  update(id: number, data: UpdateFaqData): Promise<FaqEntryView> {
    return this.prisma.faqEntry.update({
      where: { id },
      data: {
        ...(data.pregunta !== undefined ? { pregunta: data.pregunta } : {}),
        ...(data.respuesta !== undefined ? { respuesta: data.respuesta } : {}),
        ...(data.palabrasClave !== undefined ? { palabrasClave: data.palabrasClave } : {}),
        ...(data.orden !== undefined ? { orden: data.orden } : {}),
        ...(data.activo !== undefined ? { activo: data.activo } : {}),
      },
    });
  }

  async deactivate(id: number): Promise<void> {
    await this.prisma.faqEntry.update({ where: { id }, data: { activo: false } });
  }

  async recordQuery(data: RecordQueryData): Promise<void> {
    await this.prisma.assistantQuery.create({
      data: {
        usuarioId: data.usuarioId,
        textoPregunta: data.textoPregunta,
        tipo: data.tipo,
        faqId: data.faqId ?? null,
      },
    });
  }

  async unanswered(limit = 50): Promise<UnansweredQuestion[]> {
    const safeLimit = Math.min(100, Math.max(1, limit));
    const rows = await this.prisma.$queryRaw<
      Array<{ text: string; count: bigint | number; lastAt: Date | string | null }>
    >(Prisma.sql`
      SELECT texto_pregunta AS text, COUNT(*) AS count, MAX(creado_en) AS lastAt
      FROM assistant_queries
      WHERE tipo = 'no_match' AND texto_pregunta IS NOT NULL
      GROUP BY texto_pregunta
      ORDER BY count DESC
      LIMIT ${safeLimit}
    `);

    return rows.map((row) => ({
      text: String(row.text),
      count: Number(row.count),
      lastAt: row.lastAt ? new Date(row.lastAt) : null,
    }));
  }
}
