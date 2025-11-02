import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsEnum, IsNotEmpty, IsString, IsUUID } from "class-validator";
import { UUID } from "crypto";
import { Mode } from "src/auth/enum";

export class ModeDto {

    @ApiProperty({
        example: "new mode",
        description: "name of the mode",
        type: String
    })
    @IsString()
    @IsNotEmpty()
    name: string;
}

export class SelectModeDto {
    @ApiProperty({
        example: ["550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001"],
        description: "list of mode IDs",
        isArray: true,
        enum: Mode
    })
    @IsNotEmpty({ each: true })
    @IsUUID("4", { each: true })
    modeIds: UUID[];
}