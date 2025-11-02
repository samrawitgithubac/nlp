import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsDateString, IsOptional, Min, Max } from 'class-validator';

export class CreateSymptomEntryRequestDTO {
  @ApiProperty({ example: 1, description: 'ID of the symptom type' })
  @IsInt()
  symptomTypeId: number;

  @ApiPropertyOptional({
    example: 1,
    description: 'ID of the symptom category',
  })
  @IsOptional()
  @IsInt()
  categoryId?: number; // Optional to validate the symptom type's category

  @ApiProperty({ example: 5, description: 'Intensity of the symptom (1-10)' })
  @IsInt()
  @Min(1)
  @Max(10)
  intensity: number;

  @ApiProperty({
    example: '2025-07-09',
    description: 'Date of the symptom entry',
  })
  @IsDateString()
  date: string;

  @ApiPropertyOptional({
    example: 'Felt severe headache in the morning.',
    description: 'Optional notes',
  })
  @IsOptional()
  notes?: string;
}

export class UpdateSymptomEntryRequestDTO {
  @ApiPropertyOptional({ example: 1, description: 'ID of the symptom type' })
  @IsOptional()
  @IsInt()
  symptomTypeId?: number;

  @ApiPropertyOptional({
    example: 1,
    description: 'ID of the symptom category',
  })
  @IsOptional()
  @IsInt()
  categoryId?: number; // Optional to validate the symptom type's category

  @ApiPropertyOptional({

    example: 7,
    description: 'Intensity of the symptom (1-10)',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  intensity?: number;

  @ApiPropertyOptional({
    example: '2025-07-10',
    description: 'Date of the symptom entry',
  })
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiPropertyOptional({
    example: 'Updated notes for headache.',
    description: 'Optional notes',
  })
  @IsOptional()
  notes?: string;
}
