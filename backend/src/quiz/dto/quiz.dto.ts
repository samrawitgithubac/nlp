import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsBoolean,
  IsArray,
  ArrayMinSize,
  ValidateNested,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

// Moved enum to the top of the file
export enum DifficultyLevelDto {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}

export class CreateAnswerDto {
  @IsString()
  @ApiProperty({
    example: 'The capital of France',
    description: 'The text of the answer',
  })
  text: string;

  @IsBoolean()
  @ApiProperty({
    example: true,
    description: 'True if this is the correct answer',
  })
  isCorrect: boolean;
}

export class CreateQuestionDto {
  @IsString()
  @ApiProperty({
    example: 'What is the capital of France?',
    description: 'The question text',
  })
  text: string;

  @IsEnum(DifficultyLevelDto)  // <-- Changed here
  @ApiProperty({ enum: DifficultyLevelDto, example: DifficultyLevelDto.EASY })
  difficulty: DifficultyLevelDto;

  @IsArray()
  @ArrayMinSize(2)
  @ValidateNested({ each: true })
  @Type(() => CreateAnswerDto)
  @ApiProperty({
    type: [CreateAnswerDto],
    description: 'An array of possible answers',
  })
  answers: CreateAnswerDto[];
}

export class SubmitAnswerDto {
  @IsInt()
  @ApiProperty({
    example: 1,
    description: 'The ID of the question being answered',
  })
  questionId: number;

  @IsInt()
  @ApiProperty({ example: 2, description: 'The ID of the selected answer' })
  answerId: number;
}

export class GetQuestionQueryDto {
  @IsOptional()
  @IsEnum(DifficultyLevelDto)  
  @ApiProperty({ enum: DifficultyLevelDto, required: false })
  difficulty?: DifficultyLevelDto;
}

export class LevelAdvanceDto {
  @IsEnum(DifficultyLevelDto)  
  @ApiProperty({ enum: DifficultyLevelDto, example: DifficultyLevelDto.MEDIUM })
  targetLevel: DifficultyLevelDto;
}