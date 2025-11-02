import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsNotEmpty, IsNumber } from "class-validator";

export class BasalBodyTempDto {
    @IsNotEmpty()
    @IsDateString()
    @ApiProperty({ example: '2024-11-21T00:00:00Z', description: 'date for the data' })
    date: Date;
    @IsNotEmpty()
    @IsNumber()
    @ApiProperty({ example: 36.5, description: 'temp for the data' })
    temp: number;
}

export class BasalBodyTempUpdateDto {
    @IsNotEmpty()
    @IsNumber()
    @ApiProperty({ example: 36.5, description: 'temp for the data' })
    temp: number;
}