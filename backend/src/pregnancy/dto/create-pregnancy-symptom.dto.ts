import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsObject, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreatePregnancySymptomDto {

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Unique identifier for the trimester to which the symptom belongs',
  })
  @IsNotEmpty()
  @IsUUID()
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000', description: 'Unique identifier for the trimester' })
  trimesterId: string;  

  @ApiProperty ({ example: 'Morning Sickness', description: 'Name of the pregnancy symptom' })
  @IsNotEmpty()
  @IsString()
  name: string;

}

export class UpdatePregnancySymptomDto {

  @ApiPropertyOptional({ example: '123e4567-e89b-12d3-a456-426614174000', description: 'Unique identifier for the trimester to which the symptom belongs' })
  @IsOptional()
  @IsUUID()
  trimesterId: string;

  @ApiPropertyOptional({ example: 'Morning Sickness', description: 'Name of the pregnancy symptom' })
  @IsOptional()
  @IsString()
  name: string;
}