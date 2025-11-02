import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUrl } from 'class-validator';

export class AddImageUrlDto {
  @ApiProperty({
    description: 'URL of the mammogram image',
    example: 'https://example.com/images/mammogram.jpg',
  })
  @IsString()
  @IsUrl({}, { message: 'Must be a valid URL' })
  imageUrl: string;
}