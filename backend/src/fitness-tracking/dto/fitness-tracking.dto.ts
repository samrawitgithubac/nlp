import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsInt, IsOptional, IsString } from "class-validator";

export class FitnessTrackingDto {
    @ApiProperty({ example: '2021-11-21T00:00:00Z', description: 'date for the activity' })
    @IsDateString()
    date: Date;

    @ApiProperty({ example: 'running', description: 'activity name' })
    @IsString()
    activity: string;

    @ApiProperty({ example: 30, description: 'duration of the activity in minutes' })
    @IsInt()
    duration: number;

    @ApiProperty({ example: 5, description: 'intensity of the activity' })
    @IsInt()
    @IsOptional()
    intensity: number;

    @ApiProperty({ example: 200, description: 'calories burned during the activity' })
    @IsInt()
    @IsOptional()
    caloriesBurned: number;
}

export class UpdateFitnessTrackingDto {
    @ApiProperty({ example: '2021-11-21T00:00:00Z', description: 'date for the activity' })
    @IsDateString()
    @IsOptional()
    date: Date;

    @ApiProperty({ example: 'Push Up', description: 'activity name' })
    @IsString()
    @IsOptional()
    activity: string;

    @ApiProperty({ example: 60, description: 'duration of the activity in minutes' })
    @IsInt()
    @IsOptional()
    duration: number;

    @ApiProperty({ example: 5, description: 'intensity of the activity' })
    @IsInt()
    @IsOptional()
    intensity: number;

    @ApiProperty({ example: 150, description: 'calories burned during the activity' })
    @IsInt()
    @IsOptional()
    caloriesBurned: number;
}