import {
  IsString, IsOptional, IsEnum, IsBoolean, IsDateString, IsInt, Min, ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// --- ENUMS ---
export enum PurposeOfVisit {
  ROUTINE = 'ROUTINE',
  FOLLOW_UP = 'FOLLOW_UP',
  COMPLAINT = 'COMPLAINT'
}

export enum AbnormalResult {
  ASCUS = 'ASCUS',
  LSIL = 'LSIL',
  HSIL = 'HSIL',
  AGC = 'AGC',
  OTHER = 'OTHER'
}

export enum CycleStatus {
  REGULAR = 'REGULAR',
  IRREGULAR = 'IRREGULAR',
  MENOPAUSE = 'MENOPAUSE',
  PREGNANT = 'PREGNANT'
}

export enum TestType {
  PAP_SMEAR = 'PAP_SMEAR',
  HPV_DNA = 'HPV_DNA',
  VIA = 'VIA',
  CO_TEST = 'CO_TEST',
  OTHER = 'OTHER'
}

export enum SampleSource {
  ENDOCERVICAL = 'ENDOCERVICAL',
  ECTOCERVICAL = 'ECTOCERVICAL',
  COMBINED = 'COMBINED',
  OTHER = 'OTHER'
}

export enum CytologyResult {
  NORMAL = 'NORMAL',
  ABNORMAL = 'ABNORMAL',
  UNSATISFACTORY = 'UNSATISFACTORY'
}

export enum CarePlanType {
  ROUTINE = 'ROUTINE',
  REPEAT = 'REPEAT',
  COLPOSCOPY = 'COLPOSCOPY',
  BIOPSY = 'BIOPSY',
  TREATMENT = 'TREATMENT',
  OTHER = 'OTHER'
}

export enum NotificationMethod {
  IN_PERSON = 'IN_PERSON',
  IN_APP = 'IN_APP',
  SMS = 'SMS',
  WRITTEN = 'WRITTEN'
}

// --- SUB DTOs ---
export class ScreeningDetailsDto {
  @ApiProperty({ enum: TestType, description: 'Type of screening test performed', example: TestType.PAP_SMEAR })
  @IsEnum(TestType)
  testType: TestType;

  @ApiProperty({ enum: SampleSource, description: 'Source of the sample collected', example: SampleSource.ENDOCERVICAL })
  @IsEnum(SampleSource)
  sampleSource: SampleSource;

  @ApiPropertyOptional({ type: String, description: 'Procedure details if any', example: 'Liquid-based cytology' })
  @IsOptional()
  @IsString()
  procedure?: string;
}

export class ScreeningResultDto {
  @ApiPropertyOptional({ type: String, format: 'date-time', description: 'Date when the result was obtained', example: '2024-06-01T10:00:00Z' })
  @IsOptional()
  @IsDateString()
  resultDate?: string;

  @ApiProperty({ enum: CytologyResult, description: 'Cytology result', example: CytologyResult.NORMAL })
  @IsEnum(CytologyResult)
  cytology: CytologyResult;

  @ApiPropertyOptional({ enum: AbnormalResult, description: 'Type of abnormal result if any', example: AbnormalResult.ASCUS })
  @IsOptional()
  @IsEnum(AbnormalResult)
  abnormalType?: AbnormalResult;

  @ApiPropertyOptional({ type: String, description: 'Other abnormal result description', example: 'Atypical glandular cells' })
  @IsOptional()
  @IsString()
  abnormalOther?: string;

  @ApiPropertyOptional({ type: Boolean, description: 'HPV positive status', example: true })
  @IsOptional()
  @IsBoolean()
  hpvPositive?: boolean;

  @ApiPropertyOptional({ type: String, description: 'Type of HPV detected', example: 'HPV 16' })
  @IsOptional()
  @IsString()
  hpvType?: string;

  @ApiPropertyOptional({ type: String, description: 'Additional comments', example: 'Sample was adequate' })
  @IsOptional()
  @IsString()
  comments?: string;
}

export class CarePlanDto {
  @ApiProperty({ enum: CarePlanType, description: 'Type of care plan', example: CarePlanType.ROUTINE })
  @IsEnum(CarePlanType)
  planType: CarePlanType;

  @ApiPropertyOptional({ type: Number, description: 'Months until repeat screening', example: 12 })
  @IsOptional()
  @IsInt()
  repeatMonths?: number;

  @ApiPropertyOptional({ type: String, format: 'date-time', description: 'Date for colposcopy', example: '2024-07-01T09:00:00Z' })
  @IsOptional()
  @IsDateString()
  colposcopyDate?: string;

  @ApiPropertyOptional({ type: String, format: 'date-time', description: 'Date for biopsy', example: '2024-08-01T09:00:00Z' })
  @IsOptional()
  @IsDateString()
  biopsyDate?: string;

  @ApiPropertyOptional({ type: String, description: 'Treatment details', example: 'Cryotherapy' })
  @IsOptional()
  @IsString()
  treatment?: string;

  @ApiPropertyOptional({ type: String, description: 'Other care plan details', example: 'Follow up in 6 months' })
  @IsOptional()
  @IsString()
  other?: string;
}

// --- MAIN DTO ---
export class CreateGyneHistoryDto {

  @ApiProperty({ enum: PurposeOfVisit, description: 'Purpose of the visit', example: PurposeOfVisit.ROUTINE })
  @IsEnum(PurposeOfVisit)
  purposeOfVisit: PurposeOfVisit;

  @ApiPropertyOptional({ type: String, description: 'Patient complaint', example: 'Lower abdominal pain' })
  @IsOptional()
  @IsString()
  patientComplaint?: string;

  @ApiPropertyOptional({ type: String, format: 'date-time', description: 'Date of previous Pap smear', example: '2023-06-01T10:00:00Z' })
  @IsOptional()
  @IsDateString()
  previousPapDate?: string;

  @ApiPropertyOptional({ enum: AbnormalResult, description: 'Previous abnormal result', example: AbnormalResult.LSIL })
  @IsOptional()
  @IsEnum(AbnormalResult)
  abnormalResult?: AbnormalResult;

  @ApiPropertyOptional({ type: String, description: 'Other abnormal result', example: 'Atypical squamous cells' })
  @IsOptional()
  @IsString()
  abnormalOther?: string;

  @ApiPropertyOptional({ type: Boolean, description: 'Previous HPV test result', example: false })
  @IsOptional()
  @IsBoolean()
  previousHPV?: boolean;

  @ApiPropertyOptional({ type: String, description: 'HPV result details', example: 'Negative' })
  @IsOptional()
  @IsString()
  hpvResult?: string;

  @ApiPropertyOptional({ type: String, format: 'date-time', description: 'Last menstrual period', example: '2024-05-15T00:00:00Z' })
  @IsOptional()
  @IsDateString()
  lmp?: string;

  @ApiPropertyOptional({ enum: CycleStatus, description: 'Menstrual cycle status', example: CycleStatus.REGULAR })
  @IsOptional()
  @IsEnum(CycleStatus)
  cycleStatus?: CycleStatus;

  @ApiPropertyOptional({ type: Number, description: 'Number of pregnancies (gravida)', example: 2 })
  @IsOptional()
  @IsInt()
  gravida?: number;

  @ApiPropertyOptional({ type: Number, description: 'Number of births (para)', example: 1 })
  @IsOptional()
  @IsInt()
  para?: number;

  @ApiPropertyOptional({ type: Boolean, description: 'History of spontaneous abortion (SAB)', example: false })
  @IsOptional()
  @IsBoolean()
  sab?: boolean;

  @ApiPropertyOptional({ type: Boolean, description: 'History of therapeutic abortion (TAB)', example: false })
  @IsOptional()
  @IsBoolean()
  tab?: boolean;

  @ApiPropertyOptional({ type: Number, description: 'Age at first birth', example: 24 })
  @IsOptional()
  @IsInt()
  ageFirstBirth?: number;

  // --- Nested Sections ---
  @ApiPropertyOptional({ type: ScreeningDetailsDto, description: 'Screening details' })
  @IsOptional()
  @ValidateNested()
  @Type(() => ScreeningDetailsDto)
  screeningDetails?: ScreeningDetailsDto;

  @ApiPropertyOptional({ type: ScreeningResultDto, description: 'Screening results' })
  @IsOptional()
  @ValidateNested()
  @Type(() => ScreeningResultDto)
  results?: ScreeningResultDto;

  @ApiPropertyOptional({ type: CarePlanDto, description: 'Care plan details' })
  @IsOptional()
  @ValidateNested()
  @Type(() => CarePlanDto)
  carePlan?: CarePlanDto;
}