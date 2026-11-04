import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class AskAssistantDto {
  @ApiProperty({ example: '¿Cómo creo un reporte?' })
  @IsString()
  @MinLength(2)
  @MaxLength(300)
  message!: string;
}

export class CreateFaqDto {
  @ApiProperty({ example: '¿Cómo creo un reporte?' })
  @IsString()
  @MinLength(5)
  @MaxLength(300)
  pregunta!: string;

  @ApiProperty({ example: 'Entra a la sección Nuevo reporte…' })
  @IsString()
  @MinLength(5)
  @MaxLength(2000)
  respuesta!: string;

  @ApiPropertyOptional({ example: 'crear reporte registrar incidencia' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  palabrasClave?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  orden?: number;
}

export class UpdateFaqDto extends PartialType(CreateFaqDto) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}

export class UnansweredQueryDto {
  @ApiPropertyOptional({ default: 50, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
