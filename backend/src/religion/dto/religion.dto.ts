import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class ReligionDto {
    @ApiProperty({
        example: "new Religion",
        description: "The name of the religion",
        required: true,
    })
    @IsString()
    @IsNotEmpty()
    type: string;
}
