import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Min } from 'class-validator';

export class AssignRadiologistDto {
  @ApiProperty({
    description: 'ID of the patient to assign the radiologist to',
    example: 7,
  })
  @IsString()
  patientId: string;
}