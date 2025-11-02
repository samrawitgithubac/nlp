import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNotEmpty, IsOptional, IsString, IsInt } from 'class-validator';
import { MammogramType } from '@prisma/client';

export class CreateMammogramTestDto {
  @ApiProperty({ description: 'Patient ID', example: 1 })
  @IsNotEmpty()
  @IsString()
  patientId: string;

  @ApiProperty({ description: 'Primary Care Provider', example: 'Dr. John Smith', required: false })
  @IsOptional()
  @IsString()
  primaryCareProvider?: string;

  @ApiProperty({ description: 'Date of Examination (YYYY-MM-DD)', example: '2025-07-14' })
  @IsNotEmpty()
  @IsDateString()
  examinationDate: string;

  @ApiProperty({ description: 'Facility/Clinic Name', example: 'City Hospital', required: false })
  @IsOptional()
  @IsString()
  facilityName?: string;

  @ApiProperty({ enum: MammogramType, description: 'Type of Mammogram', example: MammogramType.SCREENING })
  @IsNotEmpty()
  @IsEnum(MammogramType)
  mammogramType: MammogramType;

  @ApiProperty({ description: 'Breast Density', example: 'Heterogeneously dense', required: false })
  @IsOptional()
  @IsString()
  breastDensity?: string;

  @ApiProperty({ description: 'Masses or Lesions Findings', example: 'No suspicious masses detected', required: false })
  @IsOptional()
  @IsString()
  masses?: string;

  @ApiProperty({ description: 'Calcifications Findings', example: 'Scattered benign calcifications', required: false })
  @IsOptional()
  @IsString()
  calcifications?: string;

  @ApiProperty({ description: 'Architectural Distortion Findings', example: 'None observed', required: false })
  @IsOptional()
  @IsString()
  architecturalDistortion?: string;

  @ApiProperty({ description: 'Asymmetry Findings', example: 'No significant asymmetry', required: false })
  @IsOptional()
  @IsString()
  asymmetry?: string;

  @ApiProperty({ description: 'Lymph Nodes Findings', example: 'No enlarged axillary lymph nodes', required: false })
  @IsOptional()
  @IsString()
  lymphNodes?: string;

  @ApiProperty({ description: 'Skin and Nipple Evaluation', example: 'No skin thickening or nipple inversion', required: false })
  @IsOptional()
  @IsString()
  skinNippleEvaluation?: string;

  @ApiProperty({ description: 'Implant Evaluation', example: 'Implants intact', required: false })
  @IsOptional()
  @IsString()
  implantEvaluation?: string;

  @ApiProperty({ description: 'Comparison with Previous Exams', example: 'Stable findings', required: false })
  @IsOptional()
  @IsString()
  comparisonPreviousExams?: string;

  @ApiProperty({ description: 'Image Quality and Technical Notes', example: 'High-quality images', required: false })
  @IsOptional()
  @IsString()
  imageQuality?: string;

  @ApiProperty({ description: 'Other Notable Findings', example: 'Fibroglandular tissue pattern', required: false })
  @IsOptional()
  @IsString()
  otherFindings?: string;

  @ApiProperty({ description: 'BI-RADS Category', example: 'BI-RADS 1 – Negative' })
  @IsNotEmpty()
  @IsString()
  biRadsCategory: string;

  @ApiProperty({ description: 'Radiologist’s Impression', example: 'No evidence of malignancy' })
  @IsNotEmpty()
  @IsString()
  radiologistImpression: string;

  @ApiProperty({ description: 'Recommendations/Follow-Up', example: 'Routine annual screening', required: false })
  @IsOptional()
  @IsString()
  recommendations?: string;

  @ApiProperty({ description: 'Patient Comments', example: 'No symptoms reported', required: false })
  @IsOptional()
  @IsString()
  patientComments?: string;

  @ApiProperty({ description: 'Other Observations', example: 'Minor skin irritation noted', required: false })
  @IsOptional()
  @IsString()
  otherObservations?: string;

  @ApiProperty({ description: 'Next Scheduled Mammogram (YYYY-MM-DD)', example: '2026-07-14', required: false })
  @IsOptional()
  @IsDateString()
  nextMammogramDate?: string;

  @ApiProperty({ description: 'Additional Tests/Procedures', example: 'Ultrasound recommended', required: false })
  @IsOptional()
  @IsString()
  additionalTests?: string;

  @ApiProperty({ description: 'Next Appointment (YYYY-MM-DD)', example: '2025-08-01', required: false })
  @IsOptional()
  @IsDateString()
  nextAppointment?: string;
}