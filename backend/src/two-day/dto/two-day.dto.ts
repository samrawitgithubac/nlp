import { ApiProperty } from "@nestjs/swagger"
import { IsBoolean, IsDateString, IsNotEmpty } from "class-validator"

export class TwoDayDto {
    @IsDateString()
    @IsNotEmpty()
    @ApiProperty({ example: '2024-11-21T00:00:00Z', description: 'date for the data' })
    date: Date
    @IsBoolean()
    @IsNotEmpty()
    @ApiProperty({ example: true, description: 'cerSecStatus for the data' })
    cerSecStatus: boolean
}

export class TwoDayUpdateDto {
    @IsBoolean()
    @IsNotEmpty()
    @ApiProperty({ example: true, description: 'cerSecStatus for the data' })
    cerSecStatus: boolean
}