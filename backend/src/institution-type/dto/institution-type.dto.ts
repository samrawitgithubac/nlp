import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class InstitutionTypeDto {
    @ApiProperty({
        example: "new Institution Type",
        description: "The name of the institution type",
        required: true,
    })
    @IsString()
    @IsNotEmpty()
    name: string
}