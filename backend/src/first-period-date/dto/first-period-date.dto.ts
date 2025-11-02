import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsNotEmpty } from "class-validator";

export class FirstPeriodDateDto{
    @IsDateString()
    @IsNotEmpty()
    @ApiProperty({ example: '2024-11-21T00:00:00Z', description: 'firstPeriodDate for the data' })  
    date: Date;
}