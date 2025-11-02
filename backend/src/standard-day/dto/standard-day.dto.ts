import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsInt, IsNotEmpty } from "class-validator";

export class StandardDayDto {
    @IsNotEmpty()
    @IsDateString()
    @ApiProperty({ example: '2024-11-21T00:00:00Z', description: 'firstPeriodDate for the data' })
    firstPeriodDate: Date;
    @IsNotEmpty()
    @IsInt()
    @ApiProperty({ example: 5, description: 'noDays for the data' })
    noDays: number;
}

export class StandardDayUpdateDto {
    @IsDateString()
    @ApiProperty({ example: '2024-11-21T00:00:00Z', description: 'firstPeriodDate for the data' })
    firstPeriodDate: Date;
    @IsInt()
    @ApiProperty({ example: 5, description: 'noDays for the data' })
    noDays: number;
}