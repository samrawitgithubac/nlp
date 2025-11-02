import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateQuestionDto,
  SubmitAnswerDto,
  DifficultyLevelDto,
} from './dto/quiz.dto';

type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
const QUIZ_LEVEL_THRESHOLDS: Record<Difficulty, number> = {
  EASY: 5,
  MEDIUM: 10,
  HARD: 0,
};

@Injectable()
export class QuizService {
  constructor(private readonly prisma: PrismaService) {}

  async createQuestion(dto: CreateQuestionDto) {
    //  transaction to ensure both question and answers are created together
    return this.prisma.$transaction(async (prisma) => {
      const correctCount = dto.answers.filter((a) => a.isCorrect).length;
      if (correctCount !== 1) {
        throw new BadRequestException(
          'Exactly one correct answer is required.',
        );
      }
      const question = await prisma.quizQuestion.create({
        data: {
          text: dto.text,
          difficulty: dto.difficulty,
        },
      });

      const answers = dto.answers.map((answerDto) => ({
        text: answerDto.text,
        isCorrect: answerDto.isCorrect,
        questionId: question.id,
      }));

      await prisma.quizAnswer.createMany({
        data: answers,
      });

      return question;
    });
  }

  async getQuestion(difficulty?: DifficultyLevelDto) {
    // Get a random question (optionally filtered by difficulty)
    const where = difficulty ? { difficulty: difficulty } : {};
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

  private async ensureProgress(userId: string) {
    return this.prisma.quizProgress.upsert({
      where: { userId },
      create: { userId, currentLevel: 'EASY' },
      update: {},
    });
  }

  async submitAnswer(userId: string, dto: SubmitAnswerDto) {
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

    const userScore = await this.prisma.quizScore.upsert({
      where: { userId: userId },
      update: {
        score: isCorrect ? { increment: 1 } : undefined, // Only increment if correct
        lastPlayed: new Date(),
      },
      create: {
        userId: userId,
        score: isCorrect ? 1 : 0,
        lastPlayed: new Date(),
      },
    });

    // Ensure and update per-level progress
    await this.ensureProgress(userId);
    if (isCorrect) {
      const scoreUpdates: any = {};
      if (question.difficulty === 'EASY')
        scoreUpdates.easyScore = { increment: 1 };
      if (question.difficulty === 'MEDIUM')
        scoreUpdates.mediumScore = { increment: 1 };
      if (question.difficulty === 'HARD')
        scoreUpdates.hardScore = { increment: 1 };
      await this.prisma.quizProgress.update({
        where: { userId },
        data: scoreUpdates,
      });
    }

    return {
      isCorrect,
      correctAnswer: correctAnswer?.id,
      newScore: userScore.score,
      difficulty: question.difficulty,
    };
  }

  async getUserScore(userId: string) {
    const userScore = await this.prisma.quizScore.findUnique({
      where: { userId: userId },
    });
    return {
      score: userScore ? userScore.score : 0,
    };
  }

  async getUserState(userId: string) {
    const progress = await this.ensureProgress(userId);
    return {
      currentLevel: progress.currentLevel,
      easyScore: progress.easyScore,
      mediumScore: progress.mediumScore,
      hardScore: progress.hardScore,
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
    const canAdvance =
      (current === 'EASY' &&
        progress.easyScore >= QUIZ_LEVEL_THRESHOLDS.EASY) ||
      (current === 'MEDIUM' &&
        progress.mediumScore >= QUIZ_LEVEL_THRESHOLDS.MEDIUM);
    if (!canAdvance)
      return { advanced: false, message: 'Minimum score not met to advance' };
    const updated = await this.prisma.quizProgress.update({
      where: { userId },
      data: { currentLevel: target },
    });
    return { advanced: true, currentLevel: updated.currentLevel };
  }
  async getLeaderboard(limit = 20) {
    const top = await this.prisma.quizScore.findMany({
      orderBy: { score: 'desc' },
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
      totalScore: row.score,
    }));
  }
}
