import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsArray, IsNotEmpty, IsString, IsUUID, ValidateNested } from "class-validator";

export class ServiceDto {
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ example: 'Cardiology', description: 'Name of the service' })
    name: string
}

export class ServiceNames {
    @IsArray()
    @IsNotEmpty()
    @Type(() => String)
    @IsString({ each: true })
    @ApiProperty({ example: ['Cardiology', 'Neurology'], description: 'List of service names' })
    serviceNames: string[]
}

export class ServiceId {
    @IsArray()
    @IsNotEmpty()
    @IsString({ each: true })
    @Type(() => String)
    @ApiProperty({
        example: [
            '550e8400-e29b-41d4-a716-446655440000',
            '550e8400-e29b-41d4-a716-446655440001'
        ], 
        description: 'List of Service IDs'
    })
    @IsUUID('4', { each: true })
    serviceIds: string[]
}