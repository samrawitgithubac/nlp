import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class FilterMedicalStaffDto {
  @ApiProperty({
    description: 'Profession name (e.g., radiologist)',
    example: 'radiologist',
    required: false,
  })
  @IsOptional()
  @IsString()
  profession?: string;

  @ApiProperty({
    description: 'Search query for first or last name',
    example: 'Jane',
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'Approval status filter',
    example: 'approved',
    required: false,
  })
  @IsOptional()
  @IsString()
  status?: string;
}
