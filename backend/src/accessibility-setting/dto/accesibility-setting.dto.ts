import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsOptional } from "class-validator";
import Api from "twilio/lib/rest/Api";

export class AccessibilitySettingDto {
    @IsBoolean()
    @IsOptional()
    @ApiProperty({ example: true, description: 'highContrastMode for the user' })
    highContrastMode: boolean;
    @IsBoolean()
    @IsOptional()
    @ApiProperty({ example: true, description: 'voiceNarrationEnabled for the user' })
    voiceNarrationEnabled: boolean;
    @IsBoolean()
    @IsOptional()
    @ApiProperty({ example: true, description: 'leftHandedMode for the user' })
    leftHandedMode: boolean;
}