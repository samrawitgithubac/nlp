import { ApiProperty } from '@nestjs/swagger';
import { IsDateString } from 'class-validator';

export class GenerateHealthReportRequestDTO {
  @ApiProperty({
    example: '2025-07-01T00:00:00Z',
    description: 'Start date for the report period (ISO 8601)',
  })
  @IsDateString()
  startDate: string;

  @ApiProperty({
    example: '2025-07-31T23:59:59Z',
    description: 'End date for the report period (ISO 8601)',
  })
  @IsDateString()
  endDate: string;
}
