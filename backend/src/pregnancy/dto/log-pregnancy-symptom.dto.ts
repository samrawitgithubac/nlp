import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsUUID, IsOptional, IsInt, IsString, Min, Max, IsNotEmpty, IsArray, ValidateNested, IsISO8601 } from 'class-validator';


export class CreateLogPregnancySymptomDto {

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Unique identifier for the pregnancy symptom',
  })
  @IsNotEmpty()
  @IsUUID()
  symptomId: string;

  @ApiPropertyOptional({
    example: 5,
    description: 'Severity of the symptom on a scale from 0 to 10',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  severity?: number;
}

export class CreatePregnacySymsDto {

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Unique identifier for the pregnancy',
  })
  @IsNotEmpty()
  @IsUUID()
  pregnancyId: string;

  @ApiProperty({
    example: '2024-01-15T12:00:00Z',
    description: 'Date when the symptoms were logged in ISO 8601 format',
  })
  @Transform(({ value }) => {
    const date = new Date(value);
    // Set time to 00:00:00 UTC
    date.setUTCHours(0, 0, 0, 0);
    return date.toISOString(); // Returns in "YYYY-MM-DDT00:00:00.000Z"
  })
  @IsISO8601()
  @IsNotEmpty()
  loggedDate: string;

  @IsOptional()
  @IsString()
  note?: string;

  @ApiPropertyOptional({
    type: [CreateLogPregnancySymptomDto],
    description: 'List of symptoms logged for the pregnancy on this date',
    example: [
      {
        symptomId: '123e4567-e89b-12d3-a456-426614174000',
        severity: 5,
      },
      {
        symptomId: '123e4567-e89b-12d3-a456-426614174001',
        severity: 3,
      },
    ],
  })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateLogPregnancySymptomDto)
  symptoms?: CreateLogPregnancySymptomDto[];

}

export class UpdateLogPregnancySymptomDto {

  @ApiPropertyOptional({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Unique identifier for the pregnancy symptom',
  })
  @IsOptional()
  @IsUUID()
  symptomId: string;

  @ApiPropertyOptional({
    example: 5,
    description: 'Severity of the symptom on a scale from 0 to 10',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  severity?: number;
}

export class UpdatePregnacySymsDto {

  @ApiPropertyOptional({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Unique identifier for the pregnancy',
  })
  @IsOptional()
  @IsUUID()
  pregnancyId: string;

  @ApiPropertyOptional({
    example: '2024-01-15T12:00:00Z',
    description: 'Date when the symptoms were logged in ISO 8601 format',
  })
  @Transform(({ value }) => {
      const date = new Date(value);
      // Set time to 00:00:00 UTC
      date.setUTCHours(0, 0, 0, 0);
      return date.toISOString(); // Returns in "YYYY-MM-DDT00:00:00.000Z"
    })
  @IsISO8601()
  @IsOptional()
  loggedDate?: string;

  @ApiPropertyOptional({
    example: 'Feeling better today',
    description: 'Optional note about the symptoms logged',
  })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiPropertyOptional({
    type: [UpdateLogPregnancySymptomDto],
    description: 'List of symptoms logged for the pregnancy on this date',
    example: [
      {
        symptomId: '123e4567-e89b-12d3-a456-426614174000',
        severity: 5,
      },
      {
        symptomId: '123e4567-e89b-12d3-a456-426614174001',
        severity: 3,
      },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateLogPregnancySymptomDto)
  symptoms?: UpdateLogPregnancySymptomDto[];

}