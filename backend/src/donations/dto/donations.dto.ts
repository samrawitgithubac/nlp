import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsString, IsOptional } from 'class-validator';

export class CreateDonationDto {
  @IsNumber()
  @ApiProperty({ example: 100.0, description: 'Amount to donate' })
  amount: number;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ example: 'Supporting community health programs', description: 'Optional note for the donation' })
  note?: string;
}