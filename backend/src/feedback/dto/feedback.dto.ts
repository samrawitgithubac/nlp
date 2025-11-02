import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsOptional, IsString } from "class-validator";

export class FeedbackDto {
    @IsInt()
    @IsOptional()
    @ApiProperty({ example: "12345" , description: 'parent feedbackId if the feedback is a reply' })
    parentFeedbackId: string;

    @IsString()
    @ApiProperty({ example: 'This is a feedback comment', description: 'feedback comment' })
    comment: string;
}

export class UpdateFeedbackDto{
    @IsString()
    @ApiProperty({ example: 'This is an updated feedback comment', description: 'feedback comment' })
    comment: string;
}
