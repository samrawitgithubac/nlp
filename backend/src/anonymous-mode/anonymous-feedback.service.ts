import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AnonymousFeedbackDto, PaginationDto } from './dto/anonymous.dto';

@Injectable()
export class AnonymousFeedbackService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get all anonymous feedbacks (public view)
   */
  async getFeedbacks(limit: number = 20, cursor?: string) {
    try {
      const feedbacks = await this.prisma.anonymousFeedback.findMany({
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        where: {
          parentFeedbackId: null, // Only get top-level feedbacks
        },
        include: {
          replies: {
            orderBy: { createdAt: 'asc' },
            select: {
              id: true,
              comment: true,
              likes: true,
              createdAt: true,
              updatedAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      if (feedbacks.length === 0 || !feedbacks) {
        return new NotFoundException('No feedbacks found.');
      }

      let nextCursor: string | null = null;
      if (feedbacks.length > limit) {
        const nextItem = feedbacks.pop();
        nextCursor = nextItem?.id || null;
      }

      return {
        data: feedbacks,
        meta: {
          nextCursor,
          hasMore: nextCursor !== null,
          limit,
        },
      };
    } catch (error) {
      return new InternalServerErrorException(error.message);
    }
  }

  /**
   * Get feedbacks by session (for the anonymous user's own feedbacks)
   */
  async getFeedbacksBySession(
    sessionId: string,
    limit: number = 20,
    cursor?: string,
  ) {
    try {
      const feedbacks = await this.prisma.anonymousFeedback.findMany({
        where: {
          sessionId,
          parentFeedbackId: null, // Only get top-level feedbacks
        },
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        include: {
          replies: {
            orderBy: { createdAt: 'asc' },
            select: {
              id: true,
              comment: true,
              likes: true,
              createdAt: true,
              updatedAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      if (feedbacks.length === 0 || !feedbacks) {
        return new NotFoundException('No feedbacks found.');
      }

      let nextCursor: string | null = null;
      if (feedbacks.length > limit) {
        const nextItem = feedbacks.pop();
        nextCursor = nextItem?.id || null;
      }

      return {
        data: feedbacks,
        meta: {
          nextCursor,
          hasMore: nextCursor !== null,
          limit,
        },
      };
    } catch (error) {
      return new InternalServerErrorException(error.message);
    }
  }

  /**
   * Get feedback by ID
   */
  async getFeedbackById(feedbackId: string) {
    try {
      const feedback = await this.prisma.anonymousFeedback.findUnique({
        where: {
          id: feedbackId,
        },
        include: {
          replies: {
            orderBy: { createdAt: 'asc' },
            select: {
              id: true,
              comment: true,
              likes: true,
              createdAt: true,
              updatedAt: true,
            },
          },
        },
      });

      if (!feedback) {
        return new NotFoundException(
          `Feedback with id ${feedbackId} not found.`,
        );
      }

      return feedback;
    } catch (error) {
      return new InternalServerErrorException(error.message);
    }
  }

  /**
   * Create anonymous feedback
   */
  async createFeedback(sessionId: string, feedbackDto: AnonymousFeedbackDto) {
    try {
      // Verify session exists and is active
      const session = await this.prisma.anonymousUser.findUnique({
        where: { sessionId },
      });

      if (!session) {
        throw new NotFoundException('Anonymous session not found');
      }

      // If this is a reply, verify parent feedback exists
      if (feedbackDto.parentFeedbackId) {
        const parentFeedback = await this.prisma.anonymousFeedback.findUnique({
          where: {
            id: feedbackDto.parentFeedbackId,
          },
        });

        if (!parentFeedback) {
          return new NotFoundException(
            `Parent feedback with id ${feedbackDto.parentFeedbackId} not found.`,
          );
        }
      }

      const feedback = await this.prisma.anonymousFeedback.create({
        data: {
          comment: feedbackDto.comment,
          parentFeedbackId: feedbackDto.parentFeedbackId,
          sessionId: sessionId,
        },
        include: {
          replies: {
            orderBy: { createdAt: 'asc' },
            select: {
              id: true,
              comment: true,
              likes: true,
              createdAt: true,
              updatedAt: true,
            },
          },
        },
      });

      return feedback;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      return new InternalServerErrorException(error.message);
    }
  }

  /**
   * Like/unlike anonymous feedback (simplified - just increments like count)
   */
  async toggleLike(feedbackId: string) {
    try {
      const feedback = await this.prisma.anonymousFeedback.findUnique({
        where: { id: feedbackId },
      });

      if (!feedback) {
        return new NotFoundException(
          `Feedback with id ${feedbackId} not found.`,
        );
      }

      // For anonymous users, we'll just increment the like count
      // In a real implementation, you might want to track likes per session
      const updatedFeedback = await this.prisma.anonymousFeedback.update({
        where: { id: feedbackId },
        data: {
          likes: { increment: 1 },
        },
      });

      return {
        feedbackId: updatedFeedback.id,
        likes: updatedFeedback.likes,
        message: 'Feedback liked successfully',
      };
    } catch (error) {
      return new InternalServerErrorException(error.message);
    }
  }

  /**
   * Update anonymous feedback (only by the same session)
   */
  async updateFeedback(sessionId: string, feedbackId: string, comment: string) {
    try {
      const existingFeedback = await this.prisma.anonymousFeedback.findUnique({
        where: {
          id: feedbackId,
          sessionId: sessionId,
        },
      });

      if (!existingFeedback) {
        return new NotFoundException(
          `Feedback with id ${feedbackId} not found or not owned by this session.`,
        );
      }

      const feedback = await this.prisma.anonymousFeedback.update({
        where: {
          id: feedbackId,
          sessionId: sessionId,
        },
        data: {
          comment: comment,
          updatedAt: new Date(),
        },
        include: {
          replies: {
            orderBy: { createdAt: 'asc' },
            select: {
              id: true,
              comment: true,
              likes: true,
              createdAt: true,
              updatedAt: true,
            },
          },
        },
      });

      return feedback;
    } catch (error) {
      return new InternalServerErrorException(error.message);
    }
  }

  /**
   * Delete anonymous feedback (only by the same session)
   */
  async deleteFeedback(sessionId: string, feedbackId: string) {
    try {
      const existingFeedback = await this.prisma.anonymousFeedback.findUnique({
        where: {
          id: feedbackId,
          sessionId: sessionId,
        },
      });

      if (!existingFeedback) {
        return new NotFoundException(
          `Feedback with id ${feedbackId} not found or not owned by this session.`,
        );
      }

      await this.prisma.anonymousFeedback.delete({
        where: {
          id: feedbackId,
        },
      });

      return { message: 'Feedback deleted successfully.' };
    } catch (error) {
      return new InternalServerErrorException(error.message);
    }
  }

  /**
   * Get feedback statistics
   */
  async getFeedbackStats() {
    try {
      const [totalFeedbacks, totalReplies, totalLikes] = await Promise.all([
        this.prisma.anonymousFeedback.count({
          where: { parentFeedbackId: null },
        }),
        this.prisma.anonymousFeedback.count({
          where: { parentFeedbackId: { not: null } },
        }),
        this.prisma.anonymousFeedback.aggregate({
          _sum: { likes: true },
        }),
      ]);

      return {
        totalFeedbacks,
        totalReplies,
        totalLikes: totalLikes._sum.likes || 0,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to get feedback statistics: ' + error.message,
      );
    }
  }
}
