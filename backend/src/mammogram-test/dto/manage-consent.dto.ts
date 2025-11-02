import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsString, IsIn } from 'class-validator';

export class ManageConsentDto {
  @ApiProperty({
    description: 'Type of consent (must be "RADIOLOGIST_ASSIGNMENT")',
    example: 'RADIOLOGIST_ASSIGNMENT',
  })
  @IsString()
  @IsIn(['RADIOLOGIST_ASSIGNMENT'], { message: 'Consent type must be "RADIOLOGIST_ASSIGNMENT"' })
  consentType: string;

  @ApiProperty({
    description: 'Whether consent is granted (true) or revoked (false)',
    example: true,
  })
  @IsBoolean()
  granted: boolean;
}