import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class UpdateAvailabilityDto {
  @ApiProperty({ description: 'Date of the availability slot (ISO format)', example: '2025-07-20' })
  @IsString()
  date: string;

  @ApiProperty({ description: 'Start time of the availability slot', example: '09:00' })
  @IsString()
  startTime: string;

  @ApiProperty({ description: 'End time of the availability slot', example: '10:00' })
  @IsString()
  endTime: string;
}