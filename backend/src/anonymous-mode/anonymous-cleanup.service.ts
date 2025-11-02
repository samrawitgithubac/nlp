import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { AnonymousAuthService } from './anonymous-auth.service';

@Injectable()
export class AnonymousCleanupService {
  private readonly logger = new Logger(AnonymousCleanupService.name);

  constructor(private readonly anonymousAuthService: AnonymousAuthService) {}

  /**
   * Clean up expired anonymous sessions every hour
   */
  @Cron(CronExpression.EVERY_HOUR)
  async handleExpiredSessionsCleanup() {
    this.logger.log('Starting cleanup of expired anonymous sessions...');

    try {
      const result = await this.anonymousAuthService.cleanupExpiredSessions();

      this.logger.log(
        `Cleanup completed: ${result.deletedUsers} users and ${result.deletedSessions} sessions deleted`,
      );
    } catch (error) {
      this.logger.error('Failed to cleanup expired sessions:', error);
    }
  }

  /**
   * Get session statistics (for monitoring)
   */
  async getCleanupStats() {
    try {
      return await this.anonymousAuthService.getSessionStats();
    } catch (error) {
      this.logger.error('Failed to get cleanup stats:', error);
      throw error;
    }
  }

  /**
   * Manual cleanup trigger (for admin purposes)
   */
  async manualCleanup() {
    this.logger.log(
      'Manual cleanup of expired anonymous sessions triggered...',
    );

    try {
      const result = await this.anonymousAuthService.cleanupExpiredSessions();

      this.logger.log(
        `Manual cleanup completed: ${result.deletedUsers} users and ${result.deletedSessions} sessions deleted`,
      );

      return result;
    } catch (error) {
      this.logger.error('Failed to perform manual cleanup:', error);
      throw error;
    }
  }
}
