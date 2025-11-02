import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class AnonymousAuthService {
  private readonly SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  /**
   * Create a new anonymous session
   */
  async createAnonymousSession(ipAddress?: string, userAgent?: string) {
    try {
      const sessionId = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + this.SESSION_DURATION);

      // Create anonymous session
      const session = await this.prisma.anonymousSession.create({
        data: {
          sessionId,
          ipAddress,
          userAgent,
          expiresAt,
        },
      });

      // Create anonymous user
      const anonymousUser = await this.prisma.anonymousUser.create({
        data: {
          sessionId,
          expiresAt,
        },
      });

      // Generate JWT token for anonymous session
      const token = await this.generateAnonymousToken(sessionId);

      return {
        sessionId,
        token,
        expiresAt: session.expiresAt,
        message: 'Anonymous session created successfully',
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create anonymous session: ' + error.message,
      );
    }
  }

  /**
   * Validate anonymous session and refresh if needed
   */
  async validateAnonymousSession(sessionId: string) {
    try {
      const session = await this.prisma.anonymousSession.findUnique({
        where: { sessionId },
      });

      if (!session) {
        throw new UnauthorizedException('Anonymous session not found');
      }

      if (!session.isActive) {
        throw new UnauthorizedException('Anonymous session is inactive');
      }

      // Check if session is expired
      if (new Date() > session.expiresAt) {
        await this.deactivateSession(sessionId);
        throw new UnauthorizedException('Anonymous session has expired');
      }

      // Update last active timestamp
      await this.updateLastActive(sessionId);

      return {
        sessionId: session.sessionId,
        expiresAt: session.expiresAt,
        isActive: session.isActive,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to validate anonymous session: ' + error.message,
      );
    }
  }

  /**
   * Refresh anonymous session (extend expiration)
   */
  async refreshAnonymousSession(sessionId: string) {
    try {
      const session = await this.validateAnonymousSession(sessionId);

      const newExpiresAt = new Date(Date.now() + this.SESSION_DURATION);

      // Update session expiration
      await this.prisma.anonymousSession.update({
        where: { sessionId },
        data: {
          expiresAt: newExpiresAt,
          lastActive: new Date(),
        },
      });

      // Update anonymous user expiration
      await this.prisma.anonymousUser.update({
        where: { sessionId },
        data: {
          expiresAt: newExpiresAt,
          lastActive: new Date(),
        },
      });

      // Generate new token
      const token = await this.generateAnonymousToken(sessionId);

      return {
        sessionId,
        token,
        expiresAt: newExpiresAt,
        message: 'Anonymous session refreshed successfully',
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to refresh anonymous session: ' + error.message,
      );
    }
  }

  /**
   * Deactivate anonymous session
   */
  async deactivateSession(sessionId: string) {
    try {
      await this.prisma.anonymousSession.update({
        where: { sessionId },
        data: { isActive: false },
      });
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to deactivate session: ' + error.message,
      );
    }
  }

  /**
   * Update last active timestamp for session
   */
  private async updateLastActive(sessionId: string) {
    try {
      await Promise.all([
        this.prisma.anonymousSession.update({
          where: { sessionId },
          data: { lastActive: new Date() },
        }),
        this.prisma.anonymousUser.update({
          where: { sessionId },
          data: { lastActive: new Date() },
        }),
      ]);
    } catch (error) {
      // Log error but don't throw - this is not critical
      console.error('Failed to update last active timestamp:', error);
    }
  }

  /**
   * Generate JWT token for anonymous session
   */
  private async generateAnonymousToken(sessionId: string): Promise<string> {
    const payload = {
      sub: sessionId,
      type: 'anonymous',
      iat: Math.floor(Date.now() / 1000),
      // Remove the exp field from the payload
    };
  
    const secret =
      this.config.get('ANONYMOUS_TOKEN_SECRET') ||
      this.config.get('ACCESS_TOKEN_SECRET');
  
    return await this.jwt.signAsync(payload, {
      secret,
      expiresIn: '24h', // Let JwtService calculate exp based on this
    });
  }

  /**
   * Verify anonymous JWT token
   */
  async verifyAnonymousToken(token: string) {
    try {
      const secret =
        this.config.get('ANONYMOUS_TOKEN_SECRET') ||
        this.config.get('ACCESS_TOKEN_SECRET');

      const payload = await this.jwt.verifyAsync(token, { secret });

      if (payload.type !== 'anonymous') {
        throw new UnauthorizedException('Invalid token type');
      }

      // Validate session is still active
      await this.validateAnonymousSession(payload.sub);

      return payload;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid anonymous token');
    }
  }

  /**
   * Clean up expired anonymous sessions (called by scheduler)
   */
  async cleanupExpiredSessions() {
    try {
      const now = new Date();

      // Deactivate expired sessions
      await this.prisma.anonymousSession.updateMany({
        where: {
          expiresAt: { lt: now },
          isActive: true,
        },
        data: { isActive: false },
      });

      // Delete expired anonymous users and related data (cascade will handle related records)
      const deletedUsers = await this.prisma.anonymousUser.deleteMany({
        where: {
          expiresAt: { lt: now },
        },
      });

      // Delete expired sessions
      const deletedSessions = await this.prisma.anonymousSession.deleteMany({
        where: {
          expiresAt: { lt: now },
        },
      });

      return {
        deletedUsers: deletedUsers.count,
        deletedSessions: deletedSessions.count,
        message: 'Expired anonymous sessions cleaned up successfully',
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to cleanup expired sessions: ' + error.message,
      );
    }
  }

  /**
   * Get session statistics
   */
  async getSessionStats() {
    try {
      const now = new Date();

      const [
        totalSessions,
        activeSessions,
        expiredSessions,
        totalAnonymousUsers,
      ] = await Promise.all([
        this.prisma.anonymousSession.count(),
        this.prisma.anonymousSession.count({
          where: { isActive: true, expiresAt: { gt: now } },
        }),
        this.prisma.anonymousSession.count({
          where: { expiresAt: { lt: now } },
        }),
        this.prisma.anonymousUser.count(),
      ]);

      return {
        totalSessions,
        activeSessions,
        expiredSessions,
        totalAnonymousUsers,
        sessionDurationHours: this.SESSION_DURATION / (1000 * 60 * 60),
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to get session stats: ' + error.message,
      );
    }
  }
}
