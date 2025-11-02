import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { QuestionnaireAnswerType } from "@prisma/client"
import { Type } from "class-transformer"
import { IsArray, IsBoolean, IsDateString, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, IsUUID, Min, ValidateNested } from "class-validator"
import { Mode } from "src/auth/enum"

export class CreateCervicalQuestionnaire {

    @ApiProperty({
        example: 'Cervical Cancer Screening Questionnaire for adult mode',
        description: 'Title of the cervical questionnaire',
    })
    @IsString()
    @IsNotEmpty()
    title: string

    @ApiProperty({
        example: 'cervical-cancer-screening-adult',
        description: 'Code for the cervical questionnaire',
    })
    @IsString()
    @IsNotEmpty()
    code: string

    @ApiProperty({
        example: Mode.ADULT,
        enum: Mode,
        description: 'Mode of the questionnaire',
    })
    @IsEnum(Mode)
    @IsNotEmpty()
    mode: Mode
}

export class UpdateCervicalQuestionnaire {

    @ApiPropertyOptional({
        example: 'Cervical Cancer Screening Questionnaire for adult mode',
        description: 'Title of the cervical questionnaire',
    })
    @IsString()
    @IsOptional()
    title: string

    @ApiPropertyOptional({
        example: 'cervical-cancer-screening-adult',
        description: 'Code for the cervical questionnaire',
    })
    @IsString()
    @IsOptional()
    code: string

    @ApiProperty({
        example: Mode.ADULT,
        enum: Mode,
        description: 'Mode of the questionnaire',
    })
    @IsEnum(Mode)
    @IsOptional()
    mode: Mode
}

export class CreateCervicalAnswerOptionDto {
    
    @ApiPropertyOptional({
        example: 'Yes',
        description: 'Label for the answer option',
    })
    @IsString()
    @IsNotEmpty()
    label: string

    @ApiProperty({
        example: 1,
        description: 'Order of the answer option',
    })
    @IsNotEmpty()
    @IsInt()
    @Min(1)
    order: number

    @ApiProperty({
        example: 'yes',
        description: 'Code for the answer option',
    })
    @IsString()
    @IsNotEmpty()
    code: string
}

export class CreateCervicalQuestionDto {

    @ApiProperty({
        example: 'Do you have any symptoms of cervical cancer?',
        description: 'The question text for the cervical question',
    })
    @IsString()
    @IsNotEmpty()
    question: string

    @ApiProperty({
        example: QuestionnaireAnswerType.TEXT,
        enum: QuestionnaireAnswerType,
        description: 'Type of the answer for the cervical question',
    })
    @IsEnum(QuestionnaireAnswerType)
    @IsNotEmpty()
    answerType: QuestionnaireAnswerType

    @ApiProperty({
        example: 1,
        description: 'Order of the cervical question',
    })
    @IsInt()
    @IsNotEmpty()
    @Min(1)
    order: number

    @ApiProperty({
        example: 'cervical-cancer-symptoms',
        description: 'Code for the cervical question',
    })
    @IsString()
    @IsNotEmpty()
    code: string

    @ApiPropertyOptional({
        type: [CreateCervicalAnswerOptionDto],
        description: 'List of answer options for the cervical question',
        example: [
            {
                label: 'Yes',
                order: 1,
                code: 'yes',
            },
            {
                label: 'No',
                order: 2,
                code: 'no',
            }
        ],
    })
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => CreateCervicalAnswerOptionDto)
    cervicalAnswerOptions?: CreateCervicalAnswerOptionDto[]
}

export class UpdateCervicalAnswerOptionDto {

    @ApiPropertyOptional({
        example: 'e209bc92-41d4-4f80-8467-80b64cb76576',
        description: 'ID of the answer option',
    })
    @IsUUID()
    @IsOptional()
    id: string

    @ApiPropertyOptional({
        example: 'Yes',
        description: 'Label for the answer option',
    })
    @IsString()
    @IsOptional()
    label: string

    @ApiPropertyOptional({
        example: 1,
        description: 'Order of the answer option',
    })
    @IsOptional()
    @IsInt()
    @Min(1)
    order: number

    @ApiPropertyOptional({
        example: 'yes',
        description: 'Code for the answer option',
    })
    @IsString()
    @IsOptional()
    code: string
}

export class UpdateCervicalQuestionDto {

    @ApiPropertyOptional({
        example: 'Do you have any symptoms of cervical cancer?',
        description: 'The question text for the cervical question',
    })
    @IsString()
    @IsOptional()
    question: string

    @ApiPropertyOptional({
        example: QuestionnaireAnswerType.TEXT,
        enum: QuestionnaireAnswerType,
        description: 'Type of the answer for the cervical question',
    })
    @IsOptional()
    @IsEnum(QuestionnaireAnswerType)
    answerType: QuestionnaireAnswerType

    @ApiPropertyOptional({
        example: 1,
        description: 'Order of the cervical question',
    })
    @IsInt()
    @IsOptional()
    @Min(1)
    order: number

    @ApiProperty({
        example: 'cervical-cancer-symptoms',
        description: 'Code for the cervical question',
    })
    @IsOptional()
    @IsString()
    code: string

    @ApiPropertyOptional({
        type: [UpdateCervicalAnswerOptionDto],
        description: 'List of answer options for the cervical question',
        example: [
            {
                id: 'e209bc92-41d4-4f80-8467-80b64cb76576',
                label: 'Yes',
                order: 1,
                code: 'yes',
            },
            {
                label: 'No',
                order: 2,
                code: 'no',
            }
        ],
    })
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => UpdateCervicalAnswerOptionDto)
    cervicalAnswerOptions?: UpdateCervicalAnswerOptionDto[]
}

export class CervicalAnswerSelectedOption {

    @ApiProperty({
        example: '3456-7890-1234-5678',
        description: 'ID of the selected answer option',
    })
    @IsUUID()
    @IsNotEmpty()
    answerOptionId: string
}

export class CervicalAnswer {

    @ApiProperty({
        example: 'e209bc92-41d4-4f80-8467-80b64cb76576',
        description: 'ID of the question this answer belongs to',
    })
    @IsUUID()
    @IsNotEmpty()
    questionId: string

    @ApiPropertyOptional({
        type: [CervicalAnswerSelectedOption],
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
    @Type(() => CervicalAnswerSelectedOption)

    CervicalAnswerSelectedOption: CervicalAnswerSelectedOption[]

    @ApiPropertyOptional({
        example: 'Some text response',
        description: 'Text response for the question if applicable',
    })
    @IsString()
    @IsOptional()
    valueText?: string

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

export class CervicalAnswerResponse {

    @ApiPropertyOptional({
        type: [CervicalAnswer],
        description: 'List of cervical answers',
        example: [
            {
                questionId: 'e209bc92-41d4-4f80-8467-80b64cb76576',
                CervicalAnswerSelectedOption: [
                    { answerOptionId: 'e209bc92-41d4-4f80-8467-80b64cb76576' },
                    { answerOptionId: 'e209bc92-41d4-4f80-8467-80b64cb76576' }
                ],
            },
            {
                questionId: 'e209bc92-41d4-4f80-8467-80b64cb76576',
                valueText: 'Some text response',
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
    @Type(() => CervicalAnswer)
    cervicalAnswers: CervicalAnswer[]
}
