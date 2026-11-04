import { Module } from '@nestjs/common';
import { ReportsModule } from '../reports/reports.module';
import { AskAssistantUseCase } from './application/ask-assistant.use-case';
import { ManageFaqsUseCase } from './application/manage-faqs.use-case';
import { FAQ_CLASSIFIER, FAQ_REPOSITORY } from './domain/faq.repository';
import { NoneFaqClassifier } from './infrastructure/none-faq-classifier';
import { PrismaFaqRepository } from './infrastructure/prisma-faq.repository';
import { AssistantRateLimitGuard } from './presentation/assistant-rate-limit.guard';
import { AssistantController } from './presentation/assistant.controller';

@Module({
  imports: [ReportsModule],
  controllers: [AssistantController],
  providers: [
    PrismaFaqRepository,
    { provide: FAQ_REPOSITORY, useExisting: PrismaFaqRepository },
    { provide: FAQ_CLASSIFIER, useClass: NoneFaqClassifier },
    AskAssistantUseCase,
    ManageFaqsUseCase,
    AssistantRateLimitGuard,
  ],
})
export class AssistantModule {}
