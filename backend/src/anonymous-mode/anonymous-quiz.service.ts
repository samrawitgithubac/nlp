import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  AnonymousQuizAnswerDto,
  AnonymousQuizDifficultyDto,
  AnonymousQuizAdvanceDto,
} from './dto/anonymous.dto';

type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
const QUIZ_LEVEL_THRESHOLDS: Record<Difficulty, number> = {
  EASY: 5,
  MEDIUM: 10,
  HARD: 0,
};

@Injectable()
export class AnonymousQuizService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get a random quiz question (optionally filtered by difficulty)
   */
  async getQuestion(difficulty?: AnonymousQuizDifficultyDto) {
    const where = difficulty ? { difficulty: difficulty.difficulty } : {};
    const questionCount = await this.prisma.quizQuestion.count({ where });

    if (questionCount === 0) {
      throw new NotFoundException('No questions available.');
    }

    const randomIndex = Math.floor(Math.random() * questionCount);

    const question = await this.prisma.quizQuestion.findFirst({
      where,
      skip: randomIndex,
      include: {
        answers: {
          select: { id: true, text: true }, // Only return id and text to the user
        },
      },
    });

    if (!question) {
      throw new NotFoundException('Question not found.');
    }
    return question;
  }

  /**
   * Ensure anonymous quiz progress exists
   */
  private async ensureProgress(sessionId: string) {
    return this.prisma.anonymousQuizProgress.upsert({
      where: { sessionId },
      create: { sessionId, currentLevel: 'EASY' },
      update: {},
    });
  }

  /**
   * Submit quiz answer for anonymous user
   */
  async submitAnswer(sessionId: string, dto: AnonymousQuizAnswerDto) {
    try {
      // Verify session exists
      const session = await this.prisma.anonymousUser.findUnique({
        where: { sessionId },
      });

      if (!session) {
        throw new NotFoundException('Anonymous session not found');
      }

      const question = await this.prisma.quizQuestion.findUnique({
        where: { id: dto.questionId },
        include: {
          answers: true,
        },
      });

      if (!question) {
        throw new NotFoundException('Question not found.');
      }

      const correctAnswer = question.answers.find((a) => a.isCorrect);
      const isCorrect = !!question.answers.find(
        (a) => a.id === dto.answerId && a.isCorrect,
      );

      const userScore = await this.prisma.anonymousQuizScore.upsert({
        where: { sessionId: sessionId },
        update: {
          score: isCorrect ? { increment: 1 } : undefined, // Only increment if correct
          lastPlayed: new Date(),
        },
        create: {
          sessionId: sessionId,
          score: isCorrect ? 1 : 0,
          lastPlayed: new Date(),
        },
      });

      // Ensure and update per-level progress
      await this.ensureProgress(sessionId);
      if (isCorrect) {
        const scoreUpdates: any = {};
        if (question.difficulty === 'EASY')
          scoreUpdates.easyScore = { increment: 1 };
        if (question.difficulty === 'MEDIUM')
          scoreUpdates.mediumScore = { increment: 1 };
        if (question.difficulty === 'HARD')
          scoreUpdates.hardScore = { increment: 1 };

        await this.prisma.anonymousQuizProgress.update({
          where: { sessionId },
          data: scoreUpdates,
        });
      }

      return {
        isCorrect,
        correctAnswer: correctAnswer?.id,
        newScore: userScore.score,
        difficulty: question.difficulty,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to submit answer: ' + error.message,
      );
    }
  }

  /**
   * Get anonymous user's quiz score
   */
  async getUserScore(sessionId: string) {
    try {
      // Verify session exists
      const session = await this.prisma.anonymousUser.findUnique({
        where: { sessionId },
      });

      if (!session) {
        throw new NotFoundException('Anonymous session not found');
      }

      const userScore = await this.prisma.anonymousQuizScore.findUnique({
        where: { sessionId: sessionId },
      });

      return {
        score: userScore ? userScore.score : 0,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to get user score: ' + error.message,
      );
    }
  }

  /**
   * Get anonymous user's quiz state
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
      return {
        currentLevel: progress.currentLevel,
        easyScore: progress.easyScore,
        mediumScore: progress.mediumScore,
        hardScore: progress.hardScore,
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
  async attemptAdvance(sessionId: string, dto: AnonymousQuizAdvanceDto) {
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

      const canAdvance =
        (current === 'EASY' &&
          progress.easyScore >= QUIZ_LEVEL_THRESHOLDS.EASY) ||
        (current === 'MEDIUM' &&
          progress.mediumScore >= QUIZ_LEVEL_THRESHOLDS.MEDIUM);

      if (!canAdvance)
        return { advanced: false, message: 'Minimum score not met to advance' };

      const updated = await this.prisma.anonymousQuizProgress.update({
        where: { sessionId },
        data: { currentLevel: dto.target },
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
   * Get anonymous quiz leaderboard (top scores)
   */
  async getLeaderboard(limit = 20) {
    try {
      const top = await this.prisma.anonymousQuizScore.findMany({
        orderBy: { score: 'desc' },
        take: limit,
      });

      return top.map((row, idx) => ({
        rank: idx + 1,
        sessionId: row.sessionId,
        totalScore: row.score,
        lastPlayed: row.lastPlayed,
      }));
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to get leaderboard: ' + error.message,
      );
    }
  }

  /**
   * Get quiz statistics
   */
  async getQuizStats() {
    try {
      const [
        totalQuestions,
        totalAnonymousPlayers,
        totalAnswers,
        averageScore,
      ] = await Promise.all([
        this.prisma.quizQuestion.count(),
        this.prisma.anonymousQuizScore.count(),
        this.prisma.anonymousQuizScore.aggregate({
          _sum: { score: true },
        }),
        this.prisma.anonymousQuizScore.aggregate({
          _avg: { score: true },
        }),
      ]);

      return {
        totalQuestions,
        totalAnonymousPlayers,
        totalAnswers: totalAnswers._sum.score || 0,
        averageScore: Math.round((averageScore._avg.score || 0) * 100) / 100,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to get quiz statistics: ' + error.message,
      );
    }
  }
}
