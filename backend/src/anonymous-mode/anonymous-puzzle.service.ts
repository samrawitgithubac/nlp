import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  AnonymousPuzzleSolutionDto,
  AnonymousPuzzleDifficultyDto,
  AnonymousPuzzleAdvanceDto,
} from './dto/anonymous.dto';

type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
const LEVEL_THRESHOLDS: Record<Difficulty, number> = {
  EASY: 5,
  MEDIUM: 10,
  HARD: 0, // terminal level, no next
};

@Injectable()
export class AnonymousPuzzleService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get a random puzzle (optionally filtered by difficulty)
   */
  async getPuzzle(difficulty?: AnonymousPuzzleDifficultyDto) {
    const where = difficulty
      ? { difficulty: difficulty.difficulty as any }
      : {};
    const count = await this.prisma.puzzle.count({ where });

    if (count === 0) {
      throw new NotFoundException(
        'No puzzles found for the requested difficulty',
      );
    }

    const skip = Math.floor(Math.random() * count);
    const puzzle = await this.prisma.puzzle.findFirst({
      where,
      skip,
      select: { id: true, description: true, difficulty: true },
    });

    if (!puzzle) throw new NotFoundException('Puzzle not found');
    return puzzle;
  }

  /**
   * Ensure anonymous puzzle progress exists
   */
  private async ensureProgress(sessionId: string) {
    return this.prisma.anonymousPuzzleProgress.upsert({
      where: { sessionId },
      create: { sessionId, currentLevel: 'EASY' as any },
      update: {},
    });
  }

  /**
   * Submit puzzle solution for anonymous user
   */
  async submitSolution(sessionId: string, dto: AnonymousPuzzleSolutionDto) {
    try {
      // Verify session exists
      const session = await this.prisma.anonymousUser.findUnique({
        where: { sessionId },
      });

      if (!session) {
        throw new NotFoundException('Anonymous session not found');
      }

      const puzzle = await this.prisma.puzzle.findUnique({
        where: { id: dto.puzzleId },
      });

      if (!puzzle) throw new NotFoundException('Puzzle not found');

      const isCorrect = dto.submittedSolution === puzzle.solution;
      const progress = await this.ensureProgress(sessionId);

      if (isCorrect) {
        const scoreUpdates: any = {};
        if (puzzle.difficulty === 'EASY')
          scoreUpdates.easyScore = { increment: 1 };
        if (puzzle.difficulty === 'MEDIUM')
          scoreUpdates.mediumScore = { increment: 1 };
        if (puzzle.difficulty === 'HARD')
          scoreUpdates.hardScore = { increment: 1 };

        const updated = await this.prisma.anonymousPuzzleProgress.update({
          where: { sessionId },
          data: scoreUpdates,
        });

        await this.prisma.anonymousPuzzleScore.upsert({
          where: { sessionId },
          update: { totalScore: { increment: 1 } },
          create: { sessionId, totalScore: 1 },
        });

        return {
          isCorrect,
          progress: updated,
        };
      }

      const current = await this.prisma.anonymousPuzzleProgress.findUnique({
        where: { sessionId },
      });

      return {
        isCorrect,
        progress: current,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to submit solution: ' + error.message,
      );
    }
  }

  /**
   * Get anonymous user's puzzle state
   */
  async getUserState(sessionId: string) {
    try {
      // Verify session exists
      const session = await this.prisma.anonymousUser.findUnique({
        where: { sessionId },
      });

      if (!session) {
        throw new NotFoundException('Anonymous session not found');
      }

      const progress = await this.ensureProgress(sessionId);
      const total = await this.prisma.anonymousPuzzleScore.findUnique({
        where: { sessionId },
      });

      return {
        currentLevel: progress.currentLevel,
        easyScore: progress.easyScore,
        mediumScore: progress.mediumScore,
        hardScore: progress.hardScore,
        totalScore: total?.totalScore ?? 0,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to get user state: ' + error.message,
      );
    }
  }

  /**
   * Attempt to advance to next difficulty level
   */
  async attemptAdvance(sessionId: string, dto: AnonymousPuzzleAdvanceDto) {
    try {
      // Verify session exists
      const session = await this.prisma.anonymousUser.findUnique({
        where: { sessionId },
      });

      if (!session) {
        throw new NotFoundException('Anonymous session not found');
      }

      const progress = await this.ensureProgress(sessionId);
      const current = progress.currentLevel as Difficulty;
      const order: Difficulty[] = ['EASY', 'MEDIUM', 'HARD'];
      const currentIdx = order.indexOf(current);
      const targetIdx = order.indexOf(dto.target);

      if (targetIdx === -1)
        throw new BadRequestException('Invalid target level');
      if (targetIdx <= currentIdx) {
        return {
          advanced: false,
          message: 'Target level is not higher than current level.',
        };
      }

      if (targetIdx - currentIdx !== 1) {
        throw new BadRequestException(
          'You can only advance to the immediate next level',
        );
      }

      const thresholds = {
        EASY: LEVEL_THRESHOLDS.EASY,
        MEDIUM: LEVEL_THRESHOLDS.MEDIUM,
      } as const;

      const canAdvance =
        (current === 'EASY' && progress.easyScore >= thresholds.EASY) ||
        (current === 'MEDIUM' && progress.mediumScore >= thresholds.MEDIUM);

      if (!canAdvance) {
        return { advanced: false, message: 'Minimum score not met to advance' };
      }

      const updated = await this.prisma.anonymousPuzzleProgress.update({
        where: { sessionId },
        data: { currentLevel: dto.target as any },
      });

      return { advanced: true, currentLevel: updated.currentLevel };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to attempt advance: ' + error.message,
      );
    }
  }

  /**
   * Get anonymous puzzle leaderboard (top scores)
   */
  async getLeaderboard(limit = 20) {
    try {
      const top = await this.prisma.anonymousPuzzleScore.findMany({
        orderBy: { totalScore: 'desc' },
        take: limit,
      });

      return top.map((row, idx) => ({
        rank: idx + 1,
        sessionId: row.sessionId,
        totalScore: row.totalScore,
        updatedAt: row.updatedAt,
      }));
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to get leaderboard: ' + error.message,
      );
    }
  }

  /**
   * Get puzzle statistics
   */
  async getPuzzleStats() {
    try {
      const [
        totalPuzzles,
        totalAnonymousPlayers,
        totalSolutions,
        averageScore,
      ] = await Promise.all([
        this.prisma.puzzle.count(),
        this.prisma.anonymousPuzzleScore.count(),
        this.prisma.anonymousPuzzleScore.aggregate({
          _sum: { totalScore: true },
        }),
        this.prisma.anonymousPuzzleScore.aggregate({
          _avg: { totalScore: true },
        }),
      ]);

      return {
        totalPuzzles,
        totalAnonymousPlayers,
        totalSolutions: totalSolutions._sum.totalScore || 0,
        averageScore:
          Math.round((averageScore._avg.totalScore || 0) * 100) / 100,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to get puzzle statistics: ' + error.message,
      );
    }
  }
}
