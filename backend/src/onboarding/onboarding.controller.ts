import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpStatus,
  InternalServerErrorException,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GetUser, Roles } from 'src/auth/decorator';
import { JwtGuard } from 'src/auth/guard/jwt.guard';
import { VerificationGuard } from 'src/auth/guard/verification.guard';
import { RoleModeGuard } from 'src/auth/guard';
import { InternalRole, Role } from 'src/auth/enum';
import { OnboardingService } from './onboarding.service';
import {
  CreateOnboardingQuestionDto,
  UpdateOnboardingQuestionDto,
  OnboardingAnswerResponse,
  CreateOnboardingAnswerOptionDto,
  UpdateOnboardingAnswerOptionDto,
} from './dto';

@ApiTags('Onboarding')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Controller('onboarding')
export class OnboardingController {
  constructor(private onboardingService: OnboardingService) { }

  // Admin endpoints for managing questions
  
  @ApiOperation({ summary: 'Get all onboarding questions with pagination (Admin)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Questions retrieved successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Not found' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Number of items to return' })
  @ApiQuery({ name: 'cursor', required: false, type: String, description: 'Cursor for pagination' })
  @Get('questions')
  @Roles(InternalRole.admin)
  async getOnboardingQuestions(
    @Query('limit') limit?: number,
    @Query('cursor') cursor?: string
  ) {
    try {
      return this.onboardingService.getOnboardingQuestions(limit, cursor);
    } catch (error) {
      error instanceof NotFoundException
        ? error
        : new InternalServerErrorException('Failed to retrieve onboarding questions');
    }
  }

  @ApiOperation({ summary: 'Create onboarding question (Admin only)' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Question created successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Conflict' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
  @Post('questions')
  @Roles(InternalRole.admin)
  async createOnboardingQuestion(@Body() dto: CreateOnboardingQuestionDto) {
    try {
      const question = await this.onboardingService.createOnboardingQuestion(dto);
      return {
        message: 'Onboarding question created successfully',
        question
      };
    } catch (error) {
      if (error instanceof ConflictException || error instanceof BadRequestException) throw error;
      console.error(error);
      throw new InternalServerErrorException('Failed to create onboarding question');
    }
  }

  @ApiOperation({ summary: 'Get onboarding question by ID (Admin)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Question retrieved successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Not found' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
  @ApiParam({ name: 'id', description: 'Question ID' }) 
  @Get('questions/:id')
  @Roles(InternalRole.admin)
  async getOnboardingQuestionById(@Param('id') id: string) {
    try {
      return this.onboardingService.getOnboardingQuestionById(id);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to retrieve onboarding question');
    }
  }

  @ApiOperation({ summary: 'Update onboarding question (Admin)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Question updated successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Conflict' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Not found' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
  @ApiParam({ name: 'id', description: 'Question ID' })
  @Patch('questions/:id')
  @Roles(InternalRole.admin)
  async updateOnboardingQuestion(
    @Param('id') id: string,
    @Body() dto: UpdateOnboardingQuestionDto
  ) {
    try {
      const question = await this.onboardingService.updateOnboardingQuestion(id, dto);
      return {
        message: 'Onboarding question updated successfully',
        question
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException || error instanceof BadRequestException) throw error;
      console.error(error);
      throw new InternalServerErrorException('Failed to update onboarding question');
    }
  }

  @ApiOperation({ summary: 'Delete onboarding question (Admin)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Question deleted successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Not found' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
  @ApiParam({ name: 'id', description: 'Question ID' })
  @Delete('questions/:id')
  @Roles(InternalRole.admin)
  async deleteOnboardingQuestion(@Param('id') id: string) {
    try {
      const response = await this.onboardingService.deleteOnboardingQuestion(id);
      return {
        message: 'Onboarding question deleted successfully',
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to delete onboarding question');
    }
  }

  @ApiOperation({ summary: 'Create onboarding answer option for a question (Admin only)' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Answer option created successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Question not found' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Conflict' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
  @ApiParam({ name: 'questionId', description: 'Onboarding question ID' })
  @Post('questions/:questionId/answer-options')
  @Roles(InternalRole.admin)
  async createOnboardingAnswerOption(
    @Param('questionId') questionId: string,
    @Body() dto: CreateOnboardingAnswerOptionDto
  ) {
    try {
      const option = await this.onboardingService.createOnboardingAnswerOption(questionId, dto);
      return {
        message: 'Onboarding answer option created successfully',
        option
      };
    } catch (error) {
      if (error instanceof ConflictException || error instanceof BadRequestException || error instanceof NotFoundException) throw error;
      console.error(error);
      throw new InternalServerErrorException('Failed to create onboarding answer option');
    }
  }

  @ApiOperation({ summary: 'Update onboarding answer option (Admin)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Answer option updated successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Conflict' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Not found' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
  @ApiParam({ name: 'id', description: 'Answer option ID' })
  @Patch('answer-options/:id')
  @Roles(InternalRole.admin)
  async updateOnboardingAnswerOption(
    @Param('id') id: string,
    @Body() dto: UpdateOnboardingAnswerOptionDto
  ) {
    try {
      const option = await this.onboardingService.updateOnboardingAnswerOption(id, dto);
      return {
        message: 'Onboarding answer option updated successfully',
        option
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException || error instanceof BadRequestException) throw error;
      console.error(error);
      throw new InternalServerErrorException('Failed to update onboarding answer option');
    }
  }

  @ApiOperation({ summary: 'Delete onboarding answer option (Admin)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Answer option deleted successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Not found' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
  @ApiParam({ name: 'id', description: 'Answer option ID' })
  @Delete('answer-options/:id')
  @Roles(InternalRole.admin)
  async deleteOnboardingAnswerOption(@Param('id') id: string) {
    try {
      const response = await this.onboardingService.deleteOnboardingAnswerOption(id);
      return {
        message: 'Onboarding answer option deleted successfully',
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      console.error(error);
      throw new InternalServerErrorException('Failed to delete onboarding answer option');
    }
  }

  // User endpoints

  @ApiOperation({ summary: 'Get critical onboarding questions for current user (personal user)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Questions retrieved successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Number of items to return' })
  @ApiQuery({ name: 'cursor', required: false, type: String, description: 'Cursor for pagination' })
  @Get('my-critical-questions')
  @Roles(Role.user, Role.professional, Role.institution)
  async getOnboardingCriticalQuestionForUser(
    @GetUser('id') userId: string,
    @Query('limit') limit?: number,
    @Query('cursor') cursor?: string
  ) {
    try {
      return this.onboardingService.getOnboardingCriticalQuestionForUser(userId, limit, cursor);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to retrieve onboarding questions');
    }
  }

  @ApiOperation({ summary: 'Get onboarding questions for current user' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Critical questions retrieved successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Number of items to return' })
  @ApiQuery({ name: 'cursor', required: false, type: String, description: 'Cursor for pagination' })
  @Get('my-questions')
  @Roles(Role.user, Role.professional, Role.institution)
  async getOnboardingQuestionForUser(@GetUser('id') userId: string, @Query('limit') limit?: number, @Query('cursor') cursor?: string  ) {
    try {
      return this.onboardingService.getOnboardingQuestionForUser(userId, limit, cursor);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to retrieve onboarding questions');
    }
  }

  @ApiOperation({ summary: 'Get user onboarding answers' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Answers retrieved successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Not found' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Number of items to return' })
  @ApiQuery({ name: 'cursor', required: false, type: String, description: 'Cursor for pagination' })
  @Get('my-answers')
  @Roles(Role.user, Role.professional, Role.institution)
  async getMyAnswers(@GetUser('id') userId: string, @Query('limit') limit?: number, @Query('cursor') cursor?: string) {
    try {
      return this.onboardingService.getUserOnboardingAnswers(userId, limit, cursor);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to retrieve user onboarding answers');
    }
  }

  @ApiOperation({ summary: 'Get onboarding question by ID for current user' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Question retrieved successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Not found' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
  @ApiParam({ name: 'id', description: 'Question ID' })
  @Get('my-questions/:id')
  @Roles(Role.user, Role.professional, Role.institution)
  async getOnboardingQuestionByIdForUser(
    @GetUser('id') userId: string,
    @Param('id') id: string
  ) {
    try {
      return this.onboardingService.getOnboardingQuestionByIdForUser(userId, id);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to retrieve onboarding question for user');
    }
  }

  @ApiOperation({ summary: 'Submit user onboarding answers' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Answer(s) submitted successfully' })
  @Post('my-answers')
  @Roles(Role.user, Role.professional, Role.institution)
  async submitAnswer(
    @GetUser('id') userId: string,
    @Body() dto: OnboardingAnswerResponse
  ) {
    const userAnswer = await this.onboardingService.submitUserOnboardingAnswer(userId, dto);
    return {
      message: 'Onboarding answer submitted successfully',
      userAnswer
    };
  }

  // If you implement getUserOnboardingProgress, uncomment and adjust this endpoint
  // @ApiOperation({ summary: 'Get user onboarding progress' })
  // @ApiResponse({ status: HttpStatus.OK, description: 'Progress retrieved successfully' })
  // @Get('my-progress')
  // @Roles(Role.user, Role.professional, Role.institution)
  // async getMyProgress(@GetUser('id') userId: string) {
  //   return this.onboardingService.getUserOnboardingProgress(userId);
  // }
}
