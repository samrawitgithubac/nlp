import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsBoolean, IsOptional, IsEnum, IsArray, IsUUID, IsNotEmpty, ValidateNested, IsInt, IsDateString } from 'class-validator';
import { QuestionnaireAnswerType } from '@prisma/client';
import { UUID } from 'crypto';
import { Type } from 'class-transformer';

export class CreateOnboardingAnswerOptionDto {
  @ApiProperty({ description: 'Answer option text' })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiProperty({ description: 'Answer option value', required: false })
  @IsString()
  @IsNotEmpty()
  code: string;
}


export class CreateOnboardingQuestionDto {
  @ApiProperty({ description: 'Question text' })
  @IsString()
  @IsNotEmpty()
  question: string;

  // @ApiProperty({ description: 'Question category', enum: QuestionCategory })
  // @IsEnum(QuestionCategory)
  // category: QuestionCategory;

  @ApiPropertyOptional({ description: 'Whether this is a critical question' })
  @IsBoolean()
  @IsOptional()
  isCritical: boolean;

  @ApiProperty({
    description: 'Unique code for the question',
    example: 'QSTN_001'
  })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({
    example: QuestionnaireAnswerType.TEXT,
    enum: QuestionnaireAnswerType,
    description: 'Type of the answer for the onboarding question',
  })
  @IsEnum(QuestionnaireAnswerType)
  @IsNotEmpty()
  answerType: QuestionnaireAnswerType

  @ApiPropertyOptional({ description: 'Order of the question in the sequence', example: 1 })
  @IsInt()
  @IsOptional()
  order: number;

  @ApiProperty({
    description: 'Language of the question',
    example: 'english'
  })
  @IsString()
  @IsNotEmpty()
  language: string;

  @ApiProperty({
    description: 'User Mode',
    type: [String],
    example: ['adult', 'parent']
  })
  @IsArray()
  @IsOptional()
  @Type(() => String)
  userMode: string[];

  @ApiProperty({
    description: 'Age group',
    required: false,
    type: [String],
    example: ['age 13-21', 'age 22-35']
  })
  @IsArray()
  @IsOptional()
  @Type(() => String)
  ageGroup: string[];

  @ApiProperty({
    description: 'Marital status',
    required: false,
    type: [String],
    example: ['married', 'single']
  })
  @IsArray()
  @IsOptional()
  @Type(() => String)
  maritalStatus: string[];

  @ApiProperty({
    description: 'Sex',
    required: false,
    type: [String],
    example: ['male', 'female']
  })
  @IsArray()
  @IsOptional()
  @Type(() => String)
  sex: string[];

  @ApiPropertyOptional({
    description: 'Answer options for the question',
    type: [CreateOnboardingAnswerOptionDto],
    example: [
      {
        text: 'Yes',
        code: 'yes'
      },
      {
        text: 'No',
        code: 'no'
      }
    ]
  })
  @IsArray()
  @IsOptional()
  @Type(() => CreateOnboardingAnswerOptionDto)
  answerOptions: CreateOnboardingAnswerOptionDto[];
}

export class UpdateOnboardingAnswerOptionDto {

  @IsUUID()
  @IsOptional()
  id: string;

  @ApiPropertyOptional({ description: 'Updated answer option text' })
  @IsString()
  @IsOptional()
  text: string;

  @ApiPropertyOptional({ description: 'Updated answer option value', required: false })
  @IsString()
  @IsOptional()
  code: string;
}

export class UpdateOnboardingQuestionDto {
  @ApiProperty({ description: 'Question text' })
  @IsString()
  @IsOptional()
  question: string;

  // @ApiProperty({ description: 'Question category', enum: QuestionCategory })
  // @IsEnum(QuestionCategory)
  // category: QuestionCategory;

  @ApiPropertyOptional({ description: 'Whether this is a critical question' })
  @IsBoolean()
  @IsOptional()
  isCritical: boolean;

  @ApiProperty({
    description: 'Unique code for the question',
    example: 'QSTN_001'
  })
  @IsString()
  @IsOptional()
  code: string;

  @ApiProperty({
    example: QuestionnaireAnswerType.TEXT,
    enum: QuestionnaireAnswerType,
    description: 'Type of the answer for the onboarding question',
  })
  @IsEnum(QuestionnaireAnswerType)
  @IsOptional()
  answerType: QuestionnaireAnswerType

  @ApiPropertyOptional({ description: 'Order of the question in the sequence', example: 1 })
  @IsInt()
  @IsOptional()
  order: number;

  @ApiProperty({
    description: 'Language of the question',
    example: 'english'
  })
  @IsString()
  @IsOptional()
  language: string;

  @ApiProperty({
    description: 'User Mode',
    type: [String],
    example: ['adult', 'parent']
  })
  @IsArray()
  @IsOptional()
  @Type(() => String)
  userMode: string[];

  @ApiProperty({
    description: 'Age group',
    required: false,
    type: [String],
    example: ['age 13-21', 'age 22-35']
  })
  @IsArray()
  @IsOptional()
  @Type(() => String)
  ageGroup: string[];

  @ApiProperty({
    description: 'Marital status',
    required: false,
    type: [String],
    example: ['married', 'single']
  })
  @IsArray()
  @IsOptional()
  @Type(() => String)
  maritalStatus: string[];

  @ApiProperty({
    description: 'Sex',
    required: false,
    type: [String],
    example: ['male', 'female']
  })
  @IsArray()
  @IsOptional()
  @Type(() => String)
  sex: string[];

  @ApiPropertyOptional({
    description: 'Answer options for the question',
    type: [UpdateOnboardingAnswerOptionDto],
    example: [
      {
        text: 'Yes',
        code: 'yes'
      },
      {
        text: 'No',
        code: 'no'
      }
    ]
  })
  @IsArray()
  @IsOptional()
  @Type(() => UpdateOnboardingAnswerOptionDto)
  answerOptions: UpdateOnboardingAnswerOptionDto[];
}

export class OnboardingAnswerSelectedOption {

  @ApiProperty({
    example: '3456-7890-1234-5678',
    description: 'ID of the selected answer option',
  })
  @IsUUID()
  @IsNotEmpty()
  answerOptionId: string
}

export class OnboardingAnswerDto {
  @ApiProperty({ description: 'Question ID' })
  @IsUUID()
  questionId: string;

  @ApiPropertyOptional({
    example: 'Some text response',
    description: 'Text response for the question if applicable',
  })
  @IsString()
  @IsOptional()
  valueText?: string

  @ApiPropertyOptional({
    type: [OnboardingAnswerSelectedOption],
    description: 'List of selected answer options for the question',
    example: [
      {
        answerOptionId: 'e209bc92-41d4-4f80-8467-80b64cb76576',
      },
      {
        answerOptionId: 'e209bc92-41d4-4f80-8467-80b64cb76576',
      }
    ],
  })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => OnboardingAnswerSelectedOption)
  OnboardingAnswerSelectedOption: OnboardingAnswerSelectedOption[]

  @ApiPropertyOptional({
    example: 42,
    description: 'Numeric response for the question if applicable',
  })
  @IsInt()
  @IsOptional()
  valueNumber?: number

  @ApiPropertyOptional({
    example: true,
    description: 'Boolean response for the question if applicable',
  })
  @IsOptional()
  @IsBoolean()
  valueBoolean?: boolean

  @ApiPropertyOptional({
    example: '2023-10-01T00:00:00Z',
    description: 'Date response for the question if applicable',
  })
  @IsOptional()
  @IsDateString()
  valueDate?: Date
}

export class OnboardingAnswerResponse {

  @ApiPropertyOptional({
    type: [OnboardingAnswerDto],
    description: 'List of onboarding answers',
    example: [
      {
        questionId: '436771e0-3c06-4eb7-b1c1-a4690e176312',
        OnboardingAnswerSelectedOption: [
          { answerOptionId: '43457e47-cea8-4399-819d-9cac4d23a5ff' }
        ],
      },
      {
        questionId: '6aee84f8-25f6-4341-a35e-56a2dc63ef72',
        OnboardingAnswerSelectedOption: [
          { answerOptionId: '4619b3c4-5590-4904-ae47-8017f134dd49'},
          { answerOptionId: '64916392-e4ea-4448-aac6-f2918892a5d4'}
        ],
      },
      {
        questionId: 'e209bc92-41d4-4f80-8467-80b64cb76576',
        valueNumber: 42,
      },
      {
        questionId: 'e209bc92-41d4-4f80-8467-80b64cb76576',
        valueBoolean: true,
      },
      {
        questionId: 'e209bc92-41d4-4f80-8467-80b64cb76576',
        valueDate: '2023-10-01T00:00:00Z',
      }
    ],
  })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => OnboardingAnswerDto)
  cervicalAnswers: OnboardingAnswerDto[]
}


// export class GetOnboardingQuestionsDto {
//   @ApiProperty({ description: 'User mode filter', enum: UserMode, required: false })
//   @IsEnum(UserMode)
//   @IsOptional()
//   userMode?: UserMode;

//   @ApiProperty({ description: 'Age group filter', required: false })
//   @IsString()
//   @IsOptional()
//   ageGroup?: string;

//   @ApiProperty({ description: 'Marital status ID filter', required: false })
//   @IsUUID()
//   @IsOptional()
//   maritalStatusId?: string;

//   @ApiProperty({ description: 'Sex ID filter', required: false })
//   @IsUUID()
//   @IsOptional()
//   sexId?: string;

//   @ApiProperty({ description: 'Show only critical questions', required: false })
//   @IsBoolean()
//   @IsOptional()
//   isCritical?: boolean;

//   @ApiProperty({ description: 'Page number for pagination', required: false, default: 1 })
//   @IsOptional()
//   page?: number = 1;

//   @ApiProperty({ description: 'Number of items per page', required: false, default: 10 })
//   @IsOptional()
//   limit?: number = 10;
// }
