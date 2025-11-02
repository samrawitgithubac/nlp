import { Controller, Post, Body, Get, UseGuards, Query } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { QuizService } from './quiz.service';
import {
  CreateQuestionDto,
  SubmitAnswerDto,
  GetQuestionQueryDto,
  LevelAdvanceDto,
} from './dto/quiz.dto';
import { GetUser } from '../auth/decorator/get-user.decorator';
import { JwtGuard } from '../auth/guard/jwt.guard';
import { VerificationGuard } from '../auth/guard/verification.guard';
import { RoleModeGuard as RolesGuard } from '../auth/guard/roles-modes.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { InternalRole } from '../auth/enum/auth.enum';

@ApiTags('Quiz')
@Controller('quiz')
@UseGuards(JwtGuard, VerificationGuard)
@ApiBearerAuth()
export class QuizController {
  constructor(private readonly quizService: QuizService) {}
  @Post('questions')
  @UseGuards(RolesGuard)
  @Roles(InternalRole.admin)
  @ApiOperation({ summary: 'Create a new quiz question (Admin only)' })
  @ApiResponse({ status: 201, description: 'Question created successfully' })
  async createQuestion(@Body() dto: CreateQuestionDto) {
    
    //console.log('--- RECEIVED DTO ---', JSON.stringify(dto, null, 2));
    //console.log('Type of difficulty property:', typeof dto.difficulty);
    

    return this.quizService.createQuestion(dto);
  }

  @Get('question')
  @ApiOperation({
    summary: 'Get a random quiz question, optionally filtered by difficulty',
  })
  @ApiResponse({ status: 200, description: 'Question retrieved' })
  async getQuestion(@Query() query: GetQuestionQueryDto) {
    return this.quizService.getQuestion(query.difficulty);
  }

  @Post('submit')
  @ApiOperation({ summary: 'Submit an answer to a quiz question' })
  @ApiResponse({
    status: 200,
    description: 'Answer submitted and score updated',
  })
  async submitAnswer(
    @GetUser('id') userId: string,
    @Body() dto: SubmitAnswerDto,
  ) {
    return this.quizService.submitAnswer(userId, dto);
  }

  @Get('score')
  @ApiOperation({ summary: "Get the current user's quiz score" })
  @ApiResponse({ status: 200, description: 'Score retrieved' })
  async getUserScore(@GetUser('id') userId: string) {
    return this.quizService.getUserScore(userId);
  }

  @Get('state')
  @ApiOperation({
    summary: 'Get current user quiz state (level and per-level scores)',
  })
  @ApiResponse({ status: 200, description: 'State retrieved' })
  async getState(@GetUser('id') userId: string) {
    return this.quizService.getUserState(userId);
  }

  @Post('advance')
  @ApiOperation({
    summary: 'Attempt advancing to the next quiz difficulty level',
  })
  @ApiResponse({ status: 200, description: 'Advance attempt result' })
  async advance(@GetUser('id') userId: string, @Body() dto: LevelAdvanceDto) {
    return this.quizService.attemptAdvance(userId, dto.targetLevel as any);
  }
  @Get('leaderboard')
  @ApiOperation({ summary: 'Get quiz leaderboard' })
  @ApiResponse({ status: 200, description: 'Leaderboard retrieved' })
  async leaderboard() {
    return this.quizService.getLeaderboard();
  }
}
