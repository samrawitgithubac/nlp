import { IsString, IsOptional, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAnonymousSessionDto {
  @ApiPropertyOptional({
    description: 'IP address of the user (optional)',
    example: '192.168.1.100',
    type: String,
  })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiPropertyOptional({
    description: 'User agent string (optional)',
    example: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    type: String,
  })
  @IsOptional()
  @IsString()
  userAgent?: string;
}

export class RefreshAnonymousSessionDto {
  @ApiProperty({
    description: 'Session ID to refresh',
    example: 'ddc1996c-f4d4-4288-8374-d7be6d653897',
    type: String,
  })
  @IsString()
  sessionId: string;
}

export class AnonymousFeedbackDto {
  @ApiProperty({
    description: 'Feedback comment text',
    example:
      'This educational content was very helpful and easy to understand!',
    type: String,
  })
  @IsString()
  comment: string;

  @ApiPropertyOptional({
    description:
      'Parent feedback ID for replies (leave empty for new feedback)',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    type: String,
  })
  @IsOptional()
  @IsString()
  parentFeedbackId?: string;
}

export class AnonymousQuizAnswerDto {
  @ApiProperty({
    description: 'ID of the quiz question being answered',
    example: 123,
    type: Number,
  })
  @IsInt()
  questionId: number;

  @ApiProperty({
    description: 'ID of the selected answer',
    example: 456,
    type: Number,
  })
  @IsInt()
  answerId: number;
}

export class AnonymousPuzzleSolutionDto {
  @ApiProperty({
    description: 'ID of the puzzle being solved',
    example: 789,
    type: Number,
  })
  @IsInt()
  puzzleId: number;

  @ApiProperty({
    description: 'The solution submitted for the puzzle',
    example: 'contraception',
    type: String,
  })
  @IsString()
  submittedSolution: string;
}

export class AnonymousQuizDifficultyDto {
  @ApiPropertyOptional({
    description: 'Difficulty level for quiz questions',
    example: 'EASY',
    enum: ['EASY', 'MEDIUM', 'HARD'],
    type: String,
  })
  @IsOptional()
  @IsString()
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
}

export class AnonymousPuzzleDifficultyDto {
  @ApiPropertyOptional({
    description: 'Difficulty level for puzzles',
    example: 'MEDIUM',
    enum: ['EASY', 'MEDIUM', 'HARD'],
    type: String,
  })
  @IsOptional()
  @IsString()
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
}

export class AnonymousQuizAdvanceDto {
  @ApiProperty({
    description: 'Target difficulty level to advance to',
    example: 'MEDIUM',
    enum: ['EASY', 'MEDIUM', 'HARD'],
    type: String,
  })
  @IsString()
  target: 'EASY' | 'MEDIUM' | 'HARD';
}

export class AnonymousPuzzleAdvanceDto {
  @ApiProperty({
    description: 'Target difficulty level to advance to',
    example: 'HARD',
    enum: ['EASY', 'MEDIUM', 'HARD'],
    type: String,
  })
  @IsString()
  target: 'EASY' | 'MEDIUM' | 'HARD';
}

export class PaginationDto {
  @ApiPropertyOptional({
    description: 'Number of items to return (1-100)',
    example: 10,
    minimum: 1,
    maximum: 100,
    type: Number,
    default: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Cursor for pagination (get from previous response)',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    type: String,
  })
  @IsOptional()
  @IsString()
  cursor?: string;
}
