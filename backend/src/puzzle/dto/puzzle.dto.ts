import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export enum DifficultyLevelDto {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}

export class CreatePuzzleDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    example: 'Arrange the pieces to form a square',
    description: 'Optional description or hints for the puzzle',
    required: false,
  })
  description?: string;

  @IsEnum(DifficultyLevelDto)
  @ApiProperty({ enum: DifficultyLevelDto, example: DifficultyLevelDto.EASY })
  difficulty: DifficultyLevelDto;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    example: '[[1,2,3],[4,5,6],[7,8,0]]',
    description: 'The correct solution as a string (e.g., JSON-serialized state)',
  })
  solution: string;
}

export class SubmitPuzzleSolutionDto {
  @IsInt()
  @ApiProperty({
    example: 1,
    description: 'The ID of the puzzle being solved',
  })
  puzzleId: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    example: '[[1,2,3],[4,5,6],[7,8,0]]',
    description: 'The user-submitted solution as a string',
  })
  submittedSolution: string;
}

export class LevelAdvanceDto {
  @IsEnum(DifficultyLevelDto)
  @ApiProperty({ enum: DifficultyLevelDto, example: DifficultyLevelDto.MEDIUM })
  targetLevel: DifficultyLevelDto;
}

export class GetPuzzleQueryDto {
  @IsOptional()
  @IsEnum(DifficultyLevelDto)
  @ApiProperty({ enum: DifficultyLevelDto, required: false })
  difficulty?: DifficultyLevelDto;
}