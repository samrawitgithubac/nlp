import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsInt, IsNotEmpty, IsNumber } from "class-validator";
import Api from "twilio/lib/rest/Api";

export class CalanderRythmDto {
    @IsNotEmpty()
    @IsDateString()
    @ApiProperty({ example: '2024-11-21T00:00:00Z', description: 'firstPeriodDate for the data' })
    firstPeriodDate: Date;
    @IsNotEmpty()
    @IsInt()
    @ApiProperty({ example: 28, description: 'shortestNoDays for the data' })
    shortestNoDays: number;
    @IsNotEmpty()
    @IsInt()
    @ApiProperty({ example: 30, description: 'longestNoDays for the data' })
    longestNoDays: number;
}

export class CalanderRythmUpdateDto {
    @IsDateString()
    @ApiProperty({ example: '2024-11-21T00:00:00Z', description: 'firstPeriodDate for the data' })
    firstPeriodDate: Date;
    @IsInt()
    @ApiProperty({ example: 28, description: 'shortestNoDays for the data' })
    shortestNoDays: number;
    @IsNumber()
    @ApiProperty({ example: 30, description: 'longestNoDays for the data' })
    longestNoDays: number;
}