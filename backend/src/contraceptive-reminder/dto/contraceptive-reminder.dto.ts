import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

export enum ContraceptiveType {
  Pill = 'Pill',
  Patch = 'Patch',
  Injection = 'Injection',
  IUD = 'IUD',
  Other = 'Other',
}

export class CreateContraceptiveReminderRequestDTO {
  @ApiProperty({
    enum: ContraceptiveType,
    description: 'Type of contraceptive',
  })
  @IsEnum(ContraceptiveType)
  contraceptiveType: ContraceptiveType;

  @ApiProperty({
    example: '2025-07-04T08:00:00Z',
    description: 'Scheduled date and time for reminder (ISO 8601)',
  })
  @IsDateString()
  scheduleDate: string;

  @ApiPropertyOptional({
    example: 'Daily',
    description: 'Frequency of reminder (e.g., Daily, Weekly, Monthly)',
  })
  @IsOptional()
  @IsString()
  frequency?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether notifications are enabled',
  })
  @IsOptional()
  @IsBoolean()
  notificationEnabled?: boolean;

  @ApiPropertyOptional({
    example: 'Take pill with breakfast',
    description: 'Additional notes',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateContraceptiveReminderRequestDTO {
  @ApiPropertyOptional({
    enum: ContraceptiveType,
    description: 'Updated type of contraceptive',
  })
  @IsOptional()
  @IsEnum(ContraceptiveType)
  contraceptiveType?: ContraceptiveType;

  @ApiPropertyOptional({
    example: '2025-07-04T08:00:00Z',
    description: 'Updated scheduled date and time',
  })
  @IsOptional()
  @IsDateString()
  scheduleDate?: string;

  @ApiPropertyOptional({
    example: 'Weekly',
    description: 'Updated frequency of reminder',
  })
  @IsOptional()
  @IsString()
  frequency?: string;

  @ApiPropertyOptional({
    example: false,
    description: 'Updated notification preference',
  })
  @IsOptional()
  @IsBoolean()
  notificationEnabled?: boolean;

  @ApiPropertyOptional({
    example: 'Updated note',
    description: 'Updated notes',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}
