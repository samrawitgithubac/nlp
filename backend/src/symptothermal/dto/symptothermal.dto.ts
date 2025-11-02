import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsDateString, IsNotEmpty, IsNotEmptyObject, IsNumber, IsString } from "class-validator";

export class SymptothermalDto {
    @IsDateString()
    @IsNotEmpty()
    @ApiProperty({ example: '2024-11-21T00:00:00Z', description: 'date for the data' })
    date: Date;
    @IsBoolean()
    @IsNotEmpty()
    @ApiProperty({ example: true, description: 'bleedingStatus for the data' })
    bleedingStatus: boolean;
    @IsBoolean()
    @IsNotEmpty()
    @ApiProperty({ example: true, description: 'cerSecStatus for the data' })
    cerSecStatus: boolean;
    @IsNumber()
    @IsNotEmpty()
    @ApiProperty({ example: 36.5, description: 'temp for the data' })   
    temp: number;
}

export class SymptothermalUpdateDto {
    @IsBoolean()
    @ApiProperty({ example: true, description: 'bleedingStatus for the data' })
    bleedingStatus: boolean;
    @IsBoolean()
    @ApiProperty({ example: true, description: 'cerSecStatus for the data' })
    cerSecStatus: boolean;
    @IsNumber()
    @ApiProperty({ example: 36.5, description: 'temp for the data' })
    temp: number;
}