import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsDateString, 
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
  IsEnum,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';
import { BreastSelfExamSymptom, ExaminationMethod } from '../enum/breast-self-examination.enum';

export class ObservationDTO {

  @ApiProperty({ enum: ExaminationMethod, description: 'Examination method (e.g., mirror)' })
  @IsNotEmpty()
  @IsEnum(ExaminationMethod)
  method: ExaminationMethod;

  @ApiProperty({ enum: BreastSelfExamSymptom, description: 'Symptom ID (e.g., 4 = Dimple)' })
  @IsNotEmpty()
  @IsEnum(BreastSelfExamSymptom)
  symptom: BreastSelfExamSymptom;

  @ApiProperty({ example: true, description: 'Indicates if the symptom was observed' })
  @IsBoolean()
  isObserved: boolean;

  @ApiProperty({ example: 'Tenderness in upper right quadrant', required: false })
  @IsOptional()
  @IsString()
  note?: string;
}

export class CreateBreastSelfExaminationRequestDTO {

  @ApiProperty({ example: '2025-04-04T08:30:00Z', description: 'Date and time of examination (ISO 8601)' })
  @IsDateString()
  examDate: string;

  @ApiPropertyOptional({ example: 'Monthly check - felt normal', required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    type: [ObservationDTO],
    description: 'List of symptoms observed during the examination',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ObservationDTO)
  observations: ObservationDTO[];
}


export class UpdateObservationDTO {

  @ApiPropertyOptional({ enum: ExaminationMethod, description: 'Examination method (e.g., mirror)' })
  @IsOptional()
  @IsEnum(ExaminationMethod)
  method: ExaminationMethod;

  @ApiPropertyOptional({ enum: BreastSelfExamSymptom, description: 'Symptom ID (e.g., 4 = Dimple)' })
  @IsOptional()
  @IsEnum(BreastSelfExamSymptom)
  symptom: BreastSelfExamSymptom;

  @ApiPropertyOptional({ example: true, description: 'Indicates if the symptom was observed' })
  @IsOptional()
  @IsBoolean()
  isObserved: boolean;

  @ApiProperty({ example: 'Tenderness in upper right quadrant', required: false })
  @IsOptional()
  @IsString()
  note?: string;
}

export class UpdateBreastSelfExaminationRequestDTO {

  @ApiPropertyOptional({ example: '2025-04-05T10:00:00Z', description: 'Updated examination date' })
  @IsOptional()
  @IsDateString()
  examDate?: string;

  @ApiPropertyOptional({ example: 'Follow-up observation added' })
  @IsOptional()
  @IsString()
  notes?: string;

  // @ApiPropertyOptional({
  //   type: [UpdateObservationDTO],
  //   description: 'Updated list of observations',
  // })
  // @IsOptional()
  // @IsArray()
  // @ValidateNested({ each: true })
  // @Type(() => UpdateObservationDTO)
  // observations?: UpdateObservationDTO[];
}

