import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";
export class NotificationDto {
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ example: 'message', description: 'message for the notification' })
    message: string;
    @IsNotEmpty()
    @IsString()
    @ApiProperty({ example: "reminder", description: 'NotificationType for the notification' })
    notificationType: string;
}