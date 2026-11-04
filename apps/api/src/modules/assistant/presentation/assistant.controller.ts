import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { AuthUser, CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { AskAssistantUseCase } from '../application/ask-assistant.use-case';
import { ManageFaqsUseCase } from '../application/manage-faqs.use-case';
import { AssistantAnswer, FaqEntryView, UnansweredQuestion } from '../domain/assistant.types';
import { AssistantRateLimitGuard } from './assistant-rate-limit.guard';
import {
  AskAssistantDto,
  CreateFaqDto,
  UnansweredQueryDto,
  UpdateFaqDto,
} from './dto/assistant.dto';

@ApiTags('assistant')
@ApiBearerAuth()
@Controller('assistant')
export class AssistantController {
  constructor(
    private readonly askAssistant: AskAssistantUseCase,
    private readonly manageFaqs: ManageFaqsUseCase,
  ) {}

  @Get('faqs')
  @ApiOperation({ summary: 'Preguntas frecuentes activas' })
  faqs(): Promise<FaqEntryView[]> {
    return this.manageFaqs.listActive();
  }

  @Post('ask')
  @UseGuards(AssistantRateLimitGuard)
  @HttpCode(200)
  @ApiOperation({ summary: 'Responder una FAQ aprobada o el estado de un folio' })
  ask(@CurrentUser() user: AuthUser, @Body() dto: AskAssistantDto): Promise<AssistantAnswer> {
    return this.askAssistant.execute(user, dto.message);
  }

  @Post('faqs')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Crear FAQ (solo administrador)' })
  createFaq(@Body() dto: CreateFaqDto): Promise<FaqEntryView> {
    return this.manageFaqs.create(dto);
  }

  @Patch('faqs/:id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Editar o desactivar una FAQ (solo administrador)' })
  updateFaq(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFaqDto,
  ): Promise<FaqEntryView> {
    return this.manageFaqs.update(id, dto);
  }

  @Delete('faqs/:id')
  @Roles(Role.ADMIN)
  @HttpCode(204)
  @ApiOperation({ summary: 'Desactivar FAQ (borrado lógico)' })
  async deactivateFaq(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.manageFaqs.deactivate(id);
  }

  @Get('unanswered')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Preguntas sin coincidencia agrupadas (solo administrador)' })
  unanswered(@Query() query: UnansweredQueryDto): Promise<UnansweredQuestion[]> {
    return this.manageFaqs.unanswered(query.limit);
  }
}
