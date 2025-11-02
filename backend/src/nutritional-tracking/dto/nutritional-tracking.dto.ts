import { ApiProperty } from "@nestjs/swagger";
import { MealCategory } from "@prisma/client";
import { IsArray, IsDateString, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class NutritionalTrackingDto{
    @ApiProperty({example: "2025-03-11T00:00:00Z", description: "date for the nutrition"})
    @IsDateString()
    date: Date;
    @ApiProperty({example: MealCategory.breakfast, description: "meal type"})
    @IsString()
    mealType: MealCategory;
    @ApiProperty({example: "'apple', 'banana'", description: "food items"})
    @IsString()
    foodItems: string;
    @ApiProperty({example: 100, description: "calories"})
    @IsInt()
    @IsOptional()
    calories: number;
    @ApiProperty({example: 10.5, description: "protien"})
    @IsNumber()
    @IsOptional()
    protein: number;
    @ApiProperty({example: 10.5, description: "carbohydrates"})
    @IsNumber()
    @IsOptional()
    carbs: number;
    @ApiProperty({example: 10.5, description: "fats"})
    @IsNumber()
    @IsOptional()
    fats: number;
    @ApiProperty({example: 11.5, description: "water intake"})
    @IsNumber()
    @IsOptional()
    waterIntake: number
    @ApiProperty({example: "notes", description: "notes"})
    @IsString()
    @IsOptional()
    notes: string;
}

export class UpdateNutritionalTrackingDto {
    @ApiProperty({example: "2025-03-11T00:00:00Z", description: "date for the nutrition"})
    @IsDateString()
    @IsOptional()
    date: Date;
    @ApiProperty({example: MealCategory.lunch, description: "meal type"})
    @IsString()
    @IsOptional()
    mealType: MealCategory;
    @ApiProperty({example: "'apple', 'banana'", description: "food items"})
    @IsString()
    @IsOptional()
    foodItems: string;
    @ApiProperty({example: 102, description: "calories"})
    @IsInt()
    @IsOptional()
    calories: number;
    @ApiProperty({example: 10.5, description: "protien"})
    @IsNumber()
    @IsOptional()
    protein: number;
    @ApiProperty({example: 10.5, description: "carbohydrates"})
    @IsNumber()
    @IsOptional()
    carbs: number;
    @ApiProperty({example: 10.5, description: "fats"})
    @IsNumber()
    @IsOptional()
    fats: number;
    @ApiProperty({example: 11.5, description: "water intake"})
    @IsNumber()
    @IsOptional()
    waterIntake: number
    @ApiProperty({example: "notes for update", description: "notes"})
    @IsString()
    @IsOptional()
    notes: string;
}