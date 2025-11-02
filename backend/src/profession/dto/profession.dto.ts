import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class ProfessionDto {

    @ApiProperty({
        example: "new Profession",
        description: "The name of the profession",
        required: true,
    })
    @IsString()
    @IsNotEmpty()
    name: string
    
}