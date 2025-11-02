import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsOptional, IsString } from "class-validator";

export class CervicalPatientInfoDto {

    @ApiPropertyOptional({ description: 'Medical record number', example: 'MRN123456' })
    @IsString()
    @IsOptional()
    recordNo: string;

    @ApiPropertyOptional({ description: 'Full name of the patient', example: 'Jane Doe' })  
    @IsString()
    @IsOptional()
    fullName: string;

    @ApiPropertyOptional({ description: 'Date of birth of the patient', example: '1990-01-01' })
    @IsDateString()
    @IsOptional()
    dob: Date;

    @ApiPropertyOptional({ description: 'phone number of the patient', example: '+1234567890' })
    @IsString()
    @IsOptional()
    phoneNo: string;

    @ApiPropertyOptional({ description: 'Address of the patient', example: '123 Main St, City, Country' })
    @IsString()
    @IsOptional()
    address: string;
}