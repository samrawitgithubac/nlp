import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreatePuzzleDto,
  DifficultyLevelDto,
  SubmitPuzzleSolutionDto,
} from './dto/puzzle.dto';

type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

const LEVEL_THRESHOLDS: Record<Difficulty, number> = {
  EASY: 5,
  MEDIUM: 10,
  HARD: 0, // terminal level, no next
};

@Injectable()
export class PuzzleService {
  constructor(private readonly prisma: PrismaService) {}

  async createPuzzle(dto: CreatePuzzleDto) {
    return this.prisma.puzzle.create({
      data: {
        description: dto.description,
        difficulty: dto.difficulty as any,
        solution: dto.solution,
      },
    });
  }

  async getPuzzle(difficulty?: DifficultyLevelDto) {
    const where = difficulty ? { difficulty: difficulty as any } : {};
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

  private async ensureProgress(userId: string) {
    return this.prisma.puzzleProgress.upsert({
      where: { userId },
      create: { userId, currentLevel: 'EASY' as any },
      update: {},
    });
  }

  async submitSolution(userId: string, dto: SubmitPuzzleSolutionDto) {
    const puzzle = await this.prisma.puzzle.findUnique({
      where: { id: dto.puzzleId },
    });
    if (!puzzle) throw new NotFoundException('Puzzle not found');

    const isCorrect = dto.submittedSolution === puzzle.solution;

    const progress = await this.ensureProgress(userId);

    if (isCorrect) {
      const scoreUpdates: any = {};
      if (puzzle.difficulty === 'EASY')
        scoreUpdates.easyScore = { increment: 1 };
      if (puzzle.difficulty === 'MEDIUM')
        scoreUpdates.mediumScore = { increment: 1 };
      if (puzzle.difficulty === 'HARD')
        scoreUpdates.hardScore = { increment: 1 };

      const updated = await this.prisma.puzzleProgress.update({
        where: { userId },
        data: scoreUpdates,
      });

      await this.prisma.puzzleScore.upsert({
        where: { userId },
        update: { totalScore: { increment: 1 } },
        create: { userId, totalScore: 1 },
      });

      return {
        isCorrect,
        progress: updated,
      };
    }

    const current = await this.prisma.puzzleProgress.findUnique({
      where: { userId },
    });
    return {
      isCorrect,
      progress: current,
    };
  }

  async getUserState(userId: string) {
    const progress = await this.ensureProgress(userId);
    const total = await this.prisma.puzzleScore.findUnique({
      where: { userId },
    });
    return {
      currentLevel: progress.currentLevel,
      easyScore: progress.easyScore,
      mediumScore: progress.mediumScore,
      hardScore: progress.hardScore,
      totalScore: total?.totalScore ?? 0,
    };
  }

  async attemptAdvance(userId: string, target: Difficulty) {
    const progress = await this.ensureProgress(userId);
    const current = progress.currentLevel as Difficulty;
    const order: Difficulty[] = ['EASY', 'MEDIUM', 'HARD'];
    const currentIdx = order.indexOf(current);
    const targetIdx = order.indexOf(target);
    if (targetIdx === -1) throw new BadRequestException('Invalid target level');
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

    const updated = await this.prisma.puzzleProgress.update({
      where: { userId },
      data: { currentLevel: target as any },
    });
    return { advanced: true, currentLevel: updated.currentLevel };
  }

  async getLeaderboard(limit = 20) {
    const top = await this.prisma.puzzleScore.findMany({
      orderBy: { totalScore: 'desc' },
      take: limit,
      include: {
        user: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    return top.map((row, idx) => ({
      rank: idx + 1,
      userId: row.userId,
      name: [row.user?.firstName, row.user?.lastName]
        .filter(Boolean)
        .join(' ')
        .trim(),
      totalScore: row.totalScore,
    }));
  }
}