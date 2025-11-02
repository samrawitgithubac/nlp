import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsArray, IsNotEmpty } from 'class-validator';

export class CreateSubtopicRequestDTO {
  @ApiProperty({
    example: 'Morning Measurement Tips',
    description: 'Title of the subtopic',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({
    type: [String],
    example: ['Use a digital thermometer.', 'Measure at the same time daily.'],
    description: 'Array of paragraphs for the subtopic',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  paragraphs?: string[];
}

export class UpdateSubtopicRequestDTO {
  @ApiPropertyOptional({
    example: 'Best Practices for Morning BBT',
    description: 'Updated title of the subtopic',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  title?: string;

  @ApiPropertyOptional({
    type: [String],
    example: ['Updated: Use a digital thermometer.', 'Updated: Measure daily.'],
    description: 'Updated array of paragraphs for the subtopic',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  paragraphs?: string[];
}

export class CreateTopicRequestDTO {
  @ApiProperty({
    example: 'How to Measure BBT',
    description: 'Title of the topic',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({
    type: [String],
    example: ['Step 1: Measure temperature daily.', 'Step 2: Record results.'],
    description: 'Array of paragraphs for the topic',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  paragraphs?: string[];

  @ApiPropertyOptional({
    type: [CreateSubtopicRequestDTO],
    description: 'Array of subtopics for the topic',
  })
  @IsOptional()
  @IsArray()
  subtopics?: CreateSubtopicRequestDTO[];
}

export class UpdateTopicRequestDTO {
  @ApiPropertyOptional({
    example: 'Measuring BBT Correctly',
    description: 'Updated title of the topic',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  title?: string;

  @ApiPropertyOptional({
    type: [String],
    example: [
      'Updated: Measure temperature daily.',
      'Updated: Record results.',
    ],
    description: 'Updated array of paragraphs for the topic',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  paragraphs?: string[];

  @ApiPropertyOptional({
    type: [CreateSubtopicRequestDTO],
    description: 'Array of subtopics to update or create',
  })
  @IsOptional()
  @IsArray()
  subtopics?: CreateSubtopicRequestDTO[];
}

export class CreateMethodRequestDTO {
  @ApiProperty({
    example: 'Basal Body Temperature',
    description: 'Name of the fertility tracking method',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    example: 'Track body temperature to identify ovulation.',
    description: 'Description of the method',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    type: [CreateTopicRequestDTO],
    description: 'Array of topics for the method',
  })
  @IsOptional()
  @IsArray()
  topics?: CreateTopicRequestDTO[];
}

export class UpdateMethodRequestDTO {
  @ApiPropertyOptional({
    example: 'Basal Body Temperature (BBT)',
    description: 'Updated name of the method',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiPropertyOptional({
    example: 'Updated description for BBT tracking.',
    description: 'Updated description',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    type: [CreateTopicRequestDTO],
    description: 'Array of topics to update or create',
  })
  @IsOptional()
  @IsArray()
  topics?: CreateTopicRequestDTO[];
}
