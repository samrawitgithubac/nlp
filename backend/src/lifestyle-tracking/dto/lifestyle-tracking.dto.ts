import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateLifestyleTrackingRequestDTO {
  @ApiProperty({
    example: '2025-07-03T15:28:00Z',
    description: 'Date of lifestyle entry (ISO 8601)',
  })
  @IsDateString()
  date: string;

  @ApiPropertyOptional({ example: 7.5, description: 'Hours of sleep' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(24)
  sleepHours?: number;

  @ApiPropertyOptional({ example: 120, description: 'Screen time in minutes' })
  @IsOptional()
  @IsInt()
  @Min(0)
  screenTime?: number;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether meditation was practiced',
  })
  @IsOptional()
  @IsBoolean()
  meditation?: boolean;

  @ApiPropertyOptional({
    example: false,
    description: 'Whether smoking occurred',
  })
  @IsOptional()
  @IsBoolean()
  smoking?: boolean;

  @ApiPropertyOptional({
    example: 2,
    description: 'Number of alcoholic drinks',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  alcohol?: number;

  @ApiPropertyOptional({ example: 6, description: 'Stress level (1-10 scale)' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  stressLevel?: number;

  @ApiPropertyOptional({
    example: 'Felt relaxed after yoga',
    description: 'Additional notes',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateLifestyleTrackingRequestDTO {
  @ApiPropertyOptional({
    example: '2025-07-03T15:28:00Z',
    description: 'Updated date',
  })
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiPropertyOptional({ example: 8, description: 'Updated hours of sleep' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(24)
  sleepHours?: number;

  @ApiPropertyOptional({
    example: 90,
    description: 'Updated screen time in minutes',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  screenTime?: number;

  @ApiPropertyOptional({
    example: false,
    description: 'Updated meditation status',
  })
  @IsOptional()
  @IsBoolean()
  meditation?: boolean;

  @ApiPropertyOptional({ example: true, description: 'Updated smoking status' })
  @IsOptional()
  @IsBoolean()
  smoking?: boolean;

  @ApiPropertyOptional({
    example: 1,
    description: 'Updated number of alcoholic drinks',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  alcohol?: number;

  @ApiPropertyOptional({
    example: 4,
    description: 'Updated stress level (1-10)',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  stressLevel?: number;

  @ApiPropertyOptional({
    example: 'Updated note after meditation',
    description: 'Updated notes',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}
