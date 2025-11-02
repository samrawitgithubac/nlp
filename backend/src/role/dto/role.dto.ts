import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class RoleDto {

    @ApiProperty({
        example: "new role",
        description: "name of the role",
        type: String
    })
    @IsString()
    @IsNotEmpty()
    type: string;
}