import { Type } from 'class-transformer';
import {
    IsString, IsOptional, IsEnum, IsBoolean, IsDateString, IsInt, ValidateNested
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AbnormalResult, CarePlanType, CycleStatus, CytologyResult, PurposeOfVisit, SampleSource, TestType } from './create-cervical-data-log.dto';

// --- SUB DTOs ---
export class UpdateScreeningDetailsDto {
    @ApiPropertyOptional({ enum: TestType, description: 'Type of screening test', example: TestType.PAP_SMEAR })
    @IsEnum(TestType)
    testType?: TestType;

    @ApiPropertyOptional({ enum: SampleSource, description: 'Source of the sample', example: SampleSource.ENDOCERVICAL })
    @IsEnum(SampleSource)
    sampleSource?: SampleSource;

    @ApiPropertyOptional({ description: 'Procedure performed', example: 'Colposcopy' })
    @IsOptional()
    @IsString()
    procedure?: string;
}

export class UpdateScreeningResultDto {
    @ApiPropertyOptional({ description: 'Date of result', example: '2024-05-01' })
    @IsOptional()
    @IsDateString()
    resultDate?: string;

    @ApiPropertyOptional({ enum: CytologyResult, description: 'Cytology result', example: CytologyResult.NORMAL })
    @IsEnum(CytologyResult)
    cytology?: CytologyResult;

    @ApiPropertyOptional({ enum: AbnormalResult, description: 'Type of abnormal result', example: AbnormalResult.ASCUS })
    @IsOptional()
    @IsEnum(AbnormalResult)
    abnormalType?: AbnormalResult;

    @ApiPropertyOptional({ description: 'Other abnormal result', example: 'Other abnormality' })
    @IsOptional()
    @IsString()
    abnormalOther?: string;

    @ApiPropertyOptional({ description: 'HPV positive', example: true })
    @IsOptional()
    @IsBoolean()
    hpvPositive?: boolean;

    @ApiPropertyOptional({ description: 'HPV type', example: '16/18' })
    @IsOptional()
    @IsString()
    hpvType?: string;

    @ApiPropertyOptional({ description: 'Additional comments', example: 'Patient to return in 6 months' })
    @IsOptional()
    @IsString()
    comments?: string;
}

export class UpdateCarePlanDto {
    @ApiPropertyOptional({ enum: CarePlanType, description: 'Type of care plan', example: CarePlanType.ROUTINE })
    @IsEnum(CarePlanType)
    planType?: CarePlanType;

    @ApiPropertyOptional({ description: 'Repeat in months', example: 6 })
    @IsOptional()
    @IsInt()
    repeatMonths?: number;

    @ApiPropertyOptional({ description: 'Colposcopy date', example: '2024-06-01' })
    @IsOptional()
    @IsDateString()
    colposcopyDate?: string;

    @ApiPropertyOptional({ description: 'Biopsy date', example: '2024-06-15' })
    @IsOptional()
    @IsDateString()
    biopsyDate?: string;

    @ApiPropertyOptional({ description: 'Treatment details', example: 'Cryotherapy' })
    @IsOptional()
    @IsString()
    treatment?: string;

    @ApiPropertyOptional({ description: 'Other care plan details', example: 'Patient education' })
    @IsOptional()
    @IsString()
    other?: string;
}

// --- MAIN DTO ---
export class UpdateGyneHistoryDto {
    @ApiPropertyOptional({ description: 'Patient info ID', example: '123456' })
    @IsOptional()
    @IsString()
    patientInfoId?: string;

    @ApiPropertyOptional({ enum: PurposeOfVisit, description: 'Purpose of visit', example: PurposeOfVisit.ROUTINE })
    @IsOptional()
    @IsEnum(PurposeOfVisit)
    purposeOfVisit?: PurposeOfVisit;

    @ApiPropertyOptional({ description: 'Patient complaint', example: 'Irregular bleeding' })
    @IsOptional()
    @IsString()
    patientComplaint?: string;

    @ApiPropertyOptional({ description: 'Previous Pap date', example: '2023-12-01' })
    @IsOptional()
    @IsDateString()
    previousPapDate?: string;

    @ApiPropertyOptional({ enum: AbnormalResult, description: 'Previous abnormal result', example: AbnormalResult.LSIL })
    @IsOptional()
    @IsEnum(AbnormalResult)
    abnormalResult?: AbnormalResult;

    @ApiPropertyOptional({ description: 'Other abnormal result', example: 'Other abnormality' })
    @IsOptional()
    @IsString()
    abnormalOther?: string;

    @ApiPropertyOptional({ description: 'Previous HPV', example: true })
    @IsOptional()
    @IsBoolean()
    previousHPV?: boolean;

    @ApiPropertyOptional({ description: 'HPV result', example: 'Negative' })
    @IsOptional()
    @IsString()
    hpvResult?: string;

    @ApiPropertyOptional({ description: 'Last menstrual period', example: '2024-05-10' })
    @IsOptional()
    @IsDateString()
    lmp?: string;

    @ApiPropertyOptional({ enum: CycleStatus, description: 'Cycle status', example: CycleStatus.REGULAR })
    @IsOptional()
    @IsEnum(CycleStatus)
    cycleStatus?: CycleStatus;

    @ApiPropertyOptional({ description: 'Gravida', example: 2 })
    @IsOptional()
    @IsInt()
    gravida?: number;

    @ApiPropertyOptional({ description: 'Para', example: 1 })
    @IsOptional()
    @IsInt()
    para?: number;

    @ApiPropertyOptional({ description: 'Spontaneous abortion', example: false })
    @IsOptional()
    @IsBoolean()
    sab?: boolean;

    @ApiPropertyOptional({ description: 'Therapeutic abortion', example: false })
    @IsOptional()
    @IsBoolean()
    tab?: boolean;

    @ApiPropertyOptional({ description: 'Age at first birth', example: 25 })
    @IsOptional()
    @IsInt()
    ageFirstBirth?: number;

    // --- Nested Sections ---
    @ApiPropertyOptional({ type: UpdateScreeningDetailsDto, description: 'Screening details' })
    @IsOptional()
    @ValidateNested()
    @Type(() => UpdateScreeningDetailsDto)
    screeningDetails?: UpdateScreeningDetailsDto;

    @ApiPropertyOptional({ type: UpdateScreeningResultDto, description: 'Screening results' })
    @IsOptional()
    @ValidateNested()
    @Type(() => UpdateScreeningResultDto)
    results?: UpdateScreeningResultDto;

    @ApiPropertyOptional({ type: UpdateCarePlanDto, description: 'Care plan' })
    @IsOptional()
    @ValidateNested()
    @Type(() => UpdateCarePlanDto)
    carePlan?: UpdateCarePlanDto;
}