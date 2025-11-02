import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Min } from 'class-validator';

export class UpdateMedicalCounselingDto {
  @ApiProperty({ description: 'ID of the patient (user)', example: 7 })
  @IsString()
  @Min(1)
  userId: string;

  @ApiProperty({ description: 'ID of the availability slot', example: 1 })
  @IsInt()
  @Min(1)
  availabilityId: number;

  @ApiProperty({ description: 'Date of the appointment (ISO format)', example: '2025-07-20' })
  @IsString()
  date: string;

  @ApiProperty({ description: 'Start time of the appointment', example: '09:00' })
  @IsString()
  startTime: string;

  @ApiProperty({ description: 'End time of the appointment', example: '10:00' })
  @IsString()
  endTime: string;
}