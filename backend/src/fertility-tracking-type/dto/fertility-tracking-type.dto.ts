import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class FertilityTrackingTypeDto {

    @ApiProperty({
        description: 'The name for the fertility tracking type',
        example: 'basal-body-temp',
    })
    @IsString()
    @IsNotEmpty()
    name: string;
}