import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class MaritalStatusDto {

    @ApiProperty({
        example: "new Marital Status",
        description: "The name of the marital status",
        required: true,
    })
    @IsString()
    @IsNotEmpty()
    type: string    
}