import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  Headers,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { AnonymousAuthService } from './anonymous-auth.service';
import { AnonymousEducationalContentService } from './anonymous-educational-content.service';
import { AnonymousFeedbackService } from './anonymous-feedback.service';
import { AnonymousQuizService } from './anonymous-quiz.service';
import { AnonymousPuzzleService } from './anonymous-puzzle.service';
import { AnonymousCleanupService } from './anonymous-cleanup.service';
import {
  CreateAnonymousSessionDto,
  RefreshAnonymousSessionDto,
  AnonymousFeedbackDto,
  AnonymousQuizAnswerDto,
  AnonymousPuzzleSolutionDto,
  AnonymousQuizDifficultyDto,
  AnonymousPuzzleDifficultyDto,
  AnonymousQuizAdvanceDto,
  AnonymousPuzzleAdvanceDto,
  PaginationDto,
} from './dto/anonymous.dto';
import { AnonymousAuthGuard } from './guards/anonymous-auth.guard';

@ApiTags('Anonymous Mode')
@Controller('anonymous')
export class AnonymousModeController {
  constructor(
    private readonly anonymousAuthService: AnonymousAuthService,
    private readonly anonymousEducationalContentService: AnonymousEducationalContentService,
    private readonly anonymousFeedbackService: AnonymousFeedbackService,
    private readonly anonymousQuizService: AnonymousQuizService,
    private readonly anonymousPuzzleService: AnonymousPuzzleService,
    private readonly anonymousCleanupService: AnonymousCleanupService,
  ) {}

  // =============================
  // Authentication Endpoints
  // =============================

  @Post('session')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create anonymous session',
    description:
      'Creates a new anonymous session and returns a JWT token for authentication. This token is required for all protected anonymous endpoints.',
  })
  @ApiResponse({
    status: 201,
    description: 'Anonymous session created successfully',
    schema: {
      example: {
        sessionId: 'ddc1996c-f4d4-4288-8374-d7be6d653897',
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        expiresAt: '2024-01-15T12:00:00.000Z',
        message: 'Anonymous session created successfully',
      },
    },
  })
  @ApiBody({
    description: 'Optional session metadata',
    schema: {
      example: {
        ipAddress: '192.168.1.100',
        userAgent:
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    },
  })
  async createSession(
    @Body() dto: CreateAnonymousSessionDto,
    @Headers('x-forwarded-for') ipAddress?: string,
    @Headers('user-agent') userAgent?: string,
  ) {
    return this.anonymousAuthService.createAnonymousSession(
      ipAddress || dto.ipAddress,
      userAgent || dto.userAgent,
    );
  }

  @Post('session/refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Refresh anonymous session',
    description:
      'Extends the expiration time of an existing anonymous session and returns a new JWT token.',
  })
  @ApiResponse({
    status: 200,
    description: 'Session refreshed successfully',
    schema: {
      example: {
        sessionId: 'ddc1996c-f4d4-4288-8374-d7be6d653897',
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        expiresAt: '2024-01-15T12:00:00.000Z',
        message: 'Anonymous session refreshed successfully',
      },
    },
  })
  async refreshSession(@Body() dto: RefreshAnonymousSessionDto) {
    return this.anonymousAuthService.refreshAnonymousSession(dto.sessionId);
  }

  @Get('session/stats')
  async getSessionStats() {
    return this.anonymousAuthService.getSessionStats();
  }

  @Post('cleanup/manual')
  async manualCleanup() {
    return this.anonymousCleanupService.manualCleanup();
  }

  @Get('debug/token')
  @ApiOperation({
    summary: 'Debug token (for troubleshooting)',
    description:
      'Debug endpoint to check token validity without session validation',
  })
  @ApiQuery({
    name: 'token',
    required: true,
    description: 'JWT token to debug',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  async debugToken(@Query('token') token: string) {
    try {
      const secret =
        this.anonymousAuthService['config'].get('ANONYMOUS_TOKEN_SECRET') ||
        this.anonymousAuthService['config'].get('ACCESS_TOKEN_SECRET');

      const payload = await this.anonymousAuthService['jwt'].verifyAsync(
        token,
        { secret },
      );

      return {
        success: true,
        payload,
        secret: secret ? 'Secret found' : 'No secret found',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        secret: this.anonymousAuthService['config'].get(
          'ANONYMOUS_TOKEN_SECRET',
        )
          ? 'Secret found'
          : 'No secret found',
        timestamp: new Date().toISOString(),
      };
    }
  }

  @Get('debug/session')
  @ApiOperation({
    summary: 'Debug session (for troubleshooting)',
    description: 'Debug endpoint to check session status in database',
  })
  @ApiQuery({
    name: 'sessionId',
    required: true,
    description: 'Session ID to check',
    example: 'e8515120-a0f7-4d98-a200-e6a4c61e6f9d',
  })
  async debugSession(@Query('sessionId') sessionId: string) {
    try {
      // Check both AnonymousSession and AnonymousUser tables
      const [session, user] = await Promise.all([
        this.anonymousAuthService['prisma'].anonymousSession.findUnique({
          where: { sessionId },
        }),
        this.anonymousAuthService['prisma'].anonymousUser.findUnique({
          where: { sessionId },
        }),
      ]);

      const now = new Date();

      return {
        success: true,
        sessionId,
        session: session
          ? {
              ...session,
              isExpired: now > session.expiresAt,
              timeToExpiry: session.expiresAt.getTime() - now.getTime(),
            }
          : null,
        user: user
          ? {
              ...user,
              isExpired: now > user.expiresAt,
              timeToExpiry: user.expiresAt.getTime() - now.getTime(),
            }
          : null,
        currentTime: now.toISOString(),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        sessionId,
        timestamp: new Date().toISOString(),
      };
    }
  }

  // =============================
  // Educational Content Endpoints
  // =============================

  @Get('educational-content')
  async getAllEducationalContent(@Query() pagination: PaginationDto) {
    return this.anonymousEducationalContentService.getAllEducationalContent(
      pagination.limit,
      pagination.cursor,
    );
  }

  @Get('educational-content/search')
  async searchEducationalContent(
    @Query('title') title: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.anonymousEducationalContentService.searchEducationalContentByTitle(
      title,
      pagination.limit,
      pagination.cursor,
    );
  }

  @Get('educational-content/:id')
  async getEducationalContentById(
    @Param('id') id: string,
    @Query('limit') limit: number = 5,
    @Query('paragraphCursor') paragraphCursor?: string,
    @Query('subTopicCursor') subTopicCursor?: string,
  ) {
    return this.anonymousEducationalContentService.getEducationalContentById(
      id,
      limit,
      paragraphCursor,
      subTopicCursor,
    );
  }

  @Get('educational-content/main-category/:category')
  async getEducationalContentByMainCategory(
    @Param('category') category: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.anonymousEducationalContentService.getEducationalContentByMainCategory(
      category,
      pagination.limit,
      pagination.cursor,
    );
  }

  @Get('educational-content/sub-category/:subCategory')
  async getEducationalContentBySubCategory(
    @Param('subCategory') subCategory: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.anonymousEducationalContentService.getEducationalContentBySubCategory(
      subCategory,
      pagination.limit,
      pagination.cursor,
    );
  }

  @Get('main-categories')
  async getAllMainCategories(@Query() pagination: PaginationDto) {
    return this.anonymousEducationalContentService.getAllEduMainCategories(
      pagination.limit,
      pagination.cursor,
    );
  }

  @Get('main-categories/:id')
  async getMainCategoryById(@Param('id') id: string) {
    return this.anonymousEducationalContentService.getEduMainCategoryById(id);
  }

  @Get('main-categories/:id/sub-categories')
  async getSubCategoriesByMainCategoryId(
    @Param('id') id: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.anonymousEducationalContentService.getEduSubCategoriesByMainCategoryId(
      id,
      pagination.limit,
      pagination.cursor,
    );
  }

  @Get('sub-categories/:id')
  async getSubCategoryById(@Param('id') id: string) {
    return this.anonymousEducationalContentService.getEduSubCategoryById(id);
  }

  @Get('educational-content/:id/sub-topics')
  async getSubTopicsByContentId(
    @Param('id') id: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.anonymousEducationalContentService.getEduSubTopicsByEduContentId(
      id,
      pagination.limit,
      pagination.cursor,
    );
  }

  @Get('educational-content/:id/paragraphs')
  async getParagraphsByContentId(
    @Param('id') id: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.anonymousEducationalContentService.getParagraphsByEduContentId(
      id,
      pagination.limit,
      pagination.cursor,
    );
  }

  @Get('sub-topics/:id/paragraphs')
  async getParagraphsBySubTopicId(
    @Param('id') id: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.anonymousEducationalContentService.getParagraphsBySubTopicId(
      id,
      pagination.limit,
      pagination.cursor,
    );
  }

  // =============================
  // Feedback Endpoints
  // =============================

  @Get('feedback')
  @ApiOperation({
    summary: 'Get all feedback',
    description: 'Retrieve all anonymous feedback with pagination support.',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Number of items to return (1-100)',
    example: 20,
    type: Number,
  })
  @ApiQuery({
    name: 'cursor',
    required: false,
    description: 'Cursor for pagination',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Feedback retrieved successfully',
    schema: {
      example: {
        data: [
          {
            id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
            comment: 'This educational content was very helpful!',
            likes: 5,
            parentFeedbackId: null,
            sessionId: 'ddc1996c-f4d4-4288-8374-d7be6d653897',
            createdAt: '2024-01-15T10:30:00.000Z',
            updatedAt: '2024-01-15T10:30:00.000Z',
            replies: [],
          },
        ],
        meta: {
          nextCursor: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
          hasMore: true,
          limit: 20,
        },
      },
    },
  })
  async getFeedbacks(@Query() pagination: PaginationDto) {
    return this.anonymousFeedbackService.getFeedbacks(
      pagination.limit,
      pagination.cursor,
    );
  }

  @Get('feedback/stats')
  async getFeedbackStats() {
    return this.anonymousFeedbackService.getFeedbackStats();
  }

  @Get('feedback/:id')
  async getFeedbackById(@Param('id') id: string) {
    return this.anonymousFeedbackService.getFeedbackById(id);
  }

  @Post('feedback')
  @UseGuards(AnonymousAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create anonymous feedback',
    description:
      'Submit anonymous feedback or reply to existing feedback. Requires anonymous session token.',
  })
  @ApiResponse({
    status: 201,
    description: 'Feedback created successfully',
    schema: {
      example: {
        id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
        comment:
          'This educational content was very helpful and easy to understand!',
        likes: 0,
        parentFeedbackId: null,
        sessionId: 'ddc1996c-f4d4-4288-8374-d7be6d653897',
        createdAt: '2024-01-15T10:30:00.000Z',
        updatedAt: '2024-01-15T10:30:00.000Z',
        replies: [],
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing anonymous token',
    schema: {
      example: {
        message: 'Anonymous token not provided',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  async createFeedback(@Body() dto: AnonymousFeedbackDto, @Request() req: any) {
    return this.anonymousFeedbackService.createFeedback(req.sessionId, dto);
  }

  @Get('feedback/my')
  @UseGuards(AnonymousAuthGuard)
  async getMyFeedbacks(
    @Request() req: any,
    @Query() pagination: PaginationDto,
  ) {
    return this.anonymousFeedbackService.getFeedbacksBySession(
      req.sessionId,
      pagination.limit,
      pagination.cursor,
    );
  }

  @Put('feedback/:id')
  @UseGuards(AnonymousAuthGuard)
  async updateFeedback(
    @Param('id') id: string,
    @Body('comment') comment: string,
    @Request() req: any,
  ) {
    return this.anonymousFeedbackService.updateFeedback(
      req.sessionId,
      id,
      comment,
    );
  }

  @Delete('feedback/:id')
  @UseGuards(AnonymousAuthGuard)
  async deleteFeedback(@Param('id') id: string, @Request() req: any) {
    return this.anonymousFeedbackService.deleteFeedback(req.sessionId, id);
  }

  @Post('feedback/:id/like')
  async likeFeedback(@Param('id') id: string) {
    return this.anonymousFeedbackService.toggleLike(id);
  }

  // =============================
  // Quiz Endpoints
  // =============================

  @Get('quiz/question')
  @ApiOperation({
    summary: 'Get quiz question',
    description:
      'Get a random quiz question, optionally filtered by difficulty level.',
  })
  @ApiQuery({
    name: 'difficulty',
    required: false,
    description: 'Difficulty level filter',
    example: 'EASY',
    enum: ['EASY', 'MEDIUM', 'HARD'],
  })
  @ApiResponse({
    status: 200,
    description: 'Quiz question retrieved successfully',
    schema: {
      example: {
        id: 123,
        question: 'What is the most effective natural contraception method?',
        difficulty: 'EASY',
        answers: [
          { id: 456, text: 'Calendar method' },
          { id: 457, text: 'Basal body temperature method' },
          { id: 458, text: 'Cervical mucus method' },
          { id: 459, text: 'Symptothermal method' },
        ],
      },
    },
  })
  async getQuizQuestion(@Query() difficulty: AnonymousQuizDifficultyDto) {
    return this.anonymousQuizService.getQuestion(difficulty);
  }

  @Post('quiz/answer')
  @UseGuards(AnonymousAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Submit quiz answer',
    description:
      'Submit an answer for a quiz question. Requires anonymous session token.',
  })
  @ApiResponse({
    status: 200,
    description: 'Answer submitted successfully',
    schema: {
      example: {
        isCorrect: true,
        correctAnswer: 456,
        newScore: 5,
        difficulty: 'EASY',
      },
    },
  })
  async submitQuizAnswer(
    @Body() dto: AnonymousQuizAnswerDto,
    @Request() req: any,
  ) {
    return this.anonymousQuizService.submitAnswer(req.sessionId, dto);
  }

  @Get('quiz/score')
  @UseGuards(AnonymousAuthGuard)
  async getQuizScore(@Request() req: any) {
    return this.anonymousQuizService.getUserScore(req.sessionId);
  }

  @Get('quiz/state')
  @UseGuards(AnonymousAuthGuard)
  async getQuizState(@Request() req: any) {
    return this.anonymousQuizService.getUserState(req.sessionId);
  }

  @Post('quiz/advance')
  @UseGuards(AnonymousAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  async attemptQuizAdvance(
    @Body() dto: AnonymousQuizAdvanceDto,
    @Request() req: any,
  ) {
    return this.anonymousQuizService.attemptAdvance(req.sessionId, dto);
  }

  @Get('quiz/leaderboard')
  @ApiOperation({
    summary: 'Get quiz leaderboard',
    description: 'Retrieve the top quiz scores for anonymous users',
  })
  @ApiQuery({
    name:'limit',
    required: false,
    description: 'Number of items to return (1-100)',
    example: 20,
    type: Number,
    
  })
  async getQuizLeaderboard(@Query('limit', new ParseIntPipe({optional: true})) limit: number = 20) {
    return this.anonymousQuizService.getLeaderboard(limit);
  }

  @Get('quiz/stats')
  async getQuizStats() {
    return this.anonymousQuizService.getQuizStats();
  }

  // =============================
  // Puzzle Endpoints
  // =============================

  @Get('puzzle')
  @ApiOperation({
    summary: 'Get puzzle',
    description:
      'Get a random puzzle, optionally filtered by difficulty level.',
  })
  @ApiQuery({
    name: 'difficulty',
    required: false,
    description: 'Difficulty level filter',
    example: 'MEDIUM',
    enum: ['EASY', 'MEDIUM', 'HARD'],
  })
  @ApiResponse({
    status: 200,
    description: 'Puzzle retrieved successfully',
    schema: {
      example: {
        id: 789,
        description:
          'Fill in the blank: Natural family planning methods help couples achieve or avoid pregnancy by tracking __________ changes.',
        difficulty: 'MEDIUM',
      },
    },
  })
  async getPuzzle(@Query() difficulty: AnonymousPuzzleDifficultyDto) {
    return this.anonymousPuzzleService.getPuzzle(difficulty);
  }

  @Post('puzzle/solution')
  @UseGuards(AnonymousAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Submit puzzle solution',
    description:
      'Submit a solution for a puzzle. Requires anonymous session token.',
  })
  @ApiResponse({
    status: 200,
    description: 'Solution submitted successfully',
    schema: {
      example: {
        isCorrect: true,
        progress: {
          id: 1,
          sessionId: 'ddc1996c-f4d4-4288-8374-d7be6d653897',
          currentLevel: 'EASY',
          easyScore: 3,
          mediumScore: 0,
          hardScore: 0,
          createdAt: '2024-01-15T10:00:00.000Z',
          updatedAt: '2024-01-15T10:30:00.000Z',
        },
      },
    },
  })
  async submitPuzzleSolution(
    @Body() dto: AnonymousPuzzleSolutionDto,
    @Request() req: any,
  ) {
    return this.anonymousPuzzleService.submitSolution(req.sessionId, dto);
  }

  @Get('puzzle/state')
  @UseGuards(AnonymousAuthGuard)
  @ApiBearerAuth()
  async getPuzzleState(@Request() req: any) {
    return this.anonymousPuzzleService.getUserState(req.sessionId);
  }

  @Post('puzzle/advance')
  @UseGuards(AnonymousAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  async attemptPuzzleAdvance(
    @Body() dto: AnonymousPuzzleAdvanceDto,
    @Request() req: any,
  ) {
    return this.anonymousPuzzleService.attemptAdvance(req.sessionId, dto);
  }

  @Get('puzzle/leaderboard')
  @ApiOperation({
    summary: 'Get puzzle leaderboard',
    description: 'Retrieve the top puzzle scores for anonymous users',
  })
  @ApiQuery({
    name:'limit',
    required: false,
    description: 'Number of items to return (1-100)',
    example: 20,
    type: Number,
    
  })
  async getPuzzleLeaderboard(@Query('limit', new ParseIntPipe({optional: true})) limit: number = 20) {
    return this.anonymousPuzzleService.getLeaderboard(limit);
  }

  @Get('puzzle/stats')
  @ApiBearerAuth()
  async getPuzzleStats() {
    return this.anonymousPuzzleService.getPuzzleStats();
  }
}
