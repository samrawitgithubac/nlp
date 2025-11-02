import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { FeedbackService } from './feedback.service';
import { JwtGuard } from 'src/auth/guard';
import { VerificationGuard } from 'src/auth/guard/verification.guard';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GetUser } from 'src/auth/decorator';
import { FeedbackDto, UpdateFeedbackDto } from './dto';


@ApiTags('Feedback')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard)
@Controller('feedback')
export class FeedbackController {
    constructor(private service: FeedbackService){}

    @ApiOperation({ summary: 'Get all feedbacks' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Return all feedbacks' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone no not verified' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    @Get()
    async getFeedbacks() {
        return await this.service.getFeedbacks();
    }


    @ApiOperation({ summary: 'Get feedbacks by user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Return feedbacks by user' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone no not verified' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    @Get('user')
    async getFeedbacksByUser(@GetUser('id') userId: string) {
        return await this.service.getFeedbacksByUser(userId);
    }

    @ApiOperation({ summary: 'Get feedback by ID' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Return feedback by ID' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone no not verified' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    @Get(':id')
    async getFeedbackById(@Param('id') feedbackId: string) {
        return await this.service.getFeedbackById(feedbackId);
    }

    @ApiOperation({ summary: 'Create feedback' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Feedback created successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone no not verified' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    @Post()
    async createFeedback(@GetUser('id') userId: string, @Body() feedbackDto: FeedbackDto) {
        return await this.service.createFeedback(userId, feedbackDto);
    }

    @ApiOperation({ summary: 'Toggle like dislike' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Like/Dislike toggled' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone no not verified' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    @Patch(':id/like')
    @HttpCode(HttpStatus.OK)
    async toggleLikeDislike(@GetUser('id') userId: string, @Param('id') feedbackId: string) {
        return await this.service.toggleLike(userId, feedbackId);
    }

    @ApiOperation({ summary: 'Update feedback' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Feedback updated successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone no not verified' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    @Patch(':id')
    async updateFeedback(@GetUser('id') userId: string, @Param('id') feedbackId: string, @Body() feedbackDto: UpdateFeedbackDto) {
        return await this.service.updateFeedback(userId, feedbackId, feedbackDto);
    }

    @ApiOperation({ summary: 'Delete feedback' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Feedback deleted successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    @Delete(':id')
    async deleteFeedback(@GetUser('id') userId: string, @Param('id') feedbackId: string) {
        return await this.service.deleteFeedback(userId, feedbackId);
    }

}
