import { ApiProperty } from '@nestjs/swagger';
import { Mode } from 'src/auth/enum';

export class OnboardingAnswerOptionResponseDto {
  @ApiProperty({ description: 'Answer option ID' })
  id: string;

  @ApiProperty({ description: 'Answer option text' })
  text: string;

  @ApiProperty({ description: 'Answer option value', required: false })
  value?: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;
}

export class OnboardingQuestionResponseDto {
  @ApiProperty({ description: 'Question ID' })
  id: string;

  @ApiProperty({ description: 'Question text' })
  text: string;

  // @ApiProperty({ description: 'Question category', enum: QuestionCategory })
  // category: QuestionCategory;

  @ApiProperty({ description: 'User mode', enum: Mode })
  Mode: Mode;

  @ApiProperty({ description: 'Age group', required: false })
  ageGroup?: string;

  @ApiProperty({ description: 'Marital status ID', required: false })
  maritalStatusId?: string;

  @ApiProperty({ description: 'Sex ID', required: false })
  sexId?: string;

  @ApiProperty({ description: 'Whether this is a critical question' })
  isCritical: boolean;

  @ApiProperty({ description: 'Answer options for the question', type: [OnboardingAnswerOptionResponseDto] })
  answerOptions: OnboardingAnswerOptionResponseDto[];

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;
}

export class UserOnboardingAnswerResponseDto {
  @ApiProperty({ description: 'User answer ID' })
  id: string;

  @ApiProperty({ description: 'User ID' })
  userId: string;

  @ApiProperty({ description: 'Question ID' })
  questionId: string;

  @ApiProperty({ description: 'User answer' })
  answer: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;
}

export class PaginatedOnboardingQuestionsResponseDto {
  @ApiProperty({ description: 'List of onboarding questions', type: [OnboardingQuestionResponseDto] })
  questions: OnboardingQuestionResponseDto[];

  @ApiProperty({ description: 'Total number of questions' })
  total: number;

  @ApiProperty({ description: 'Current page number' })
  page: number;

  @ApiProperty({ description: 'Number of items per page' })
  limit: number;

  @ApiProperty({ description: 'Total number of pages' })
  totalPages: number;

  @ApiProperty({ description: 'Whether there is a next page' })
  hasNextPage: boolean;

  @ApiProperty({ description: 'Whether there is a previous page' })
  hasPrevPage: boolean;
}

export class UserOnboardingProgressResponseDto {
  @ApiProperty({ description: 'User ID' })
  userId: string;

  @ApiProperty({ description: 'Total number of questions for the user' })
  totalQuestions: number;

  @ApiProperty({ description: 'Number of questions answered by the user' })
  answeredQuestions: number;

  @ApiProperty({ description: 'Number of critical questions for the user' })
  totalCriticalQuestions: number;

  @ApiProperty({ description: 'Number of critical questions answered by the user' })
  answeredCriticalQuestions: number;

  @ApiProperty({ description: 'Completion percentage' })
  completionPercentage: number;

  @ApiProperty({ description: 'Whether all critical questions are answered' })
  criticalQuestionsCompleted: boolean;
}

export class CreateOnboardingQuestionResponseDto {
  @ApiProperty({ description: 'Success message' })
  message: string;

  @ApiProperty({ description: 'Created question', type: OnboardingQuestionResponseDto })
  question: OnboardingQuestionResponseDto;
}

export class UpdateOnboardingQuestionResponseDto {
  @ApiProperty({ description: 'Success message' })
  message: string;

  @ApiProperty({ description: 'Updated question', type: OnboardingQuestionResponseDto })
  question: OnboardingQuestionResponseDto;
}

export class DeleteOnboardingQuestionResponseDto {
  @ApiProperty({ description: 'Success message' })
  message: string;
}

export class CreateUserOnboardingAnswerResponseDto {
  @ApiProperty({ description: 'Success message' })
  message: string;

  @ApiProperty({ description: 'Created user answer', type: UserOnboardingAnswerResponseDto })
  userAnswer: UserOnboardingAnswerResponseDto;
}
