import { Controller, Post, Body, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PuzzleService } from './puzzle.service';
import {
  CreatePuzzleDto,
  GetPuzzleQueryDto,
  LevelAdvanceDto,
  SubmitPuzzleSolutionDto,
} from './dto/puzzle.dto';
import { GetUser } from '../auth/decorator/get-user.decorator';
import { JwtGuard } from '../auth/guard/jwt.guard';
import { VerificationGuard } from '../auth/guard/verification.guard';
import { RoleModeGuard as RolesGuard } from '../auth/guard/roles-modes.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { InternalRole } from '../auth/enum/auth.enum';

@ApiTags('Puzzle')
@Controller('puzzle')
@UseGuards(JwtGuard, VerificationGuard)
@ApiBearerAuth()
export class PuzzleController {
  constructor(private readonly puzzleService: PuzzleService) {}

  @Post('puzzles')
  @UseGuards(RolesGuard)
  @Roles(InternalRole.admin)
  @ApiOperation({ summary: 'Create a new puzzle (Admin only)' })
  @ApiResponse({ status: 201, description: 'Puzzle created successfully' })
  async createPuzzle(@Body() dto: CreatePuzzleDto) {
    return this.puzzleService.createPuzzle(dto);
  }

  @Get('puzzle')
  @ApiOperation({
    summary: 'Get a random puzzle, optionally by difficulty',
  })
  @ApiResponse({ status: 200, description: 'Puzzle retrieved' })
  async getPuzzle(@Query() query: GetPuzzleQueryDto) {
    return this.puzzleService.getPuzzle(query.difficulty);
  }

  @Post('submit')
  @ApiOperation({ summary: 'Submit a solution to a puzzle' })
  @ApiResponse({
    status: 200,
    description: 'Solution submitted and score updated if correct',
  })
  async submitSolution(
    @GetUser('id') userId: string,
    @Body() dto: SubmitPuzzleSolutionDto,
  ) {
    return this.puzzleService.submitSolution(userId, dto);
  }

  @Get('state')
  @ApiOperation({ summary: 'Get current user puzzle state (level and scores)' })
  @ApiResponse({ status: 200, description: 'State retrieved' })
  async getState(@GetUser('id') userId: string) {
    return this.puzzleService.getUserState(userId);
  }

  @Post('advance')
  @ApiOperation({ summary: 'Attempt advancing to the next difficulty level' })
  @ApiResponse({ status: 200, description: 'Advance attempt result' })
  async advance(@GetUser('id') userId: string, @Body() dto: LevelAdvanceDto) {
    return this.puzzleService.attemptAdvance(userId, dto.targetLevel as any);
  }

  @Get('leaderboard')
  @ApiOperation({ summary: 'Get puzzle leaderboard' })
  @ApiResponse({ status: 200, description: 'Leaderboard retrieved' })
  async leaderboard() {
    return this.puzzleService.getLeaderboard();
  }
}