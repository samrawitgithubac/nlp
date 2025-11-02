
import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateLanguageDto {
  @IsString()
  @ApiProperty({
    example: 'French',
    description: 'The name of the language to add',
  })
  name: string;
}

export class UpdateUserLanguageDto {
  @IsString()
  @ApiProperty({
    example: 'Amharic',
    description: 'The preferred language to set for the user',
  })
  language: string;
}