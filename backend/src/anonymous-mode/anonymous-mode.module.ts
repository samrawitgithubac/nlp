import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AnonymousModeController } from './anonymous-mode.controller';
import { AnonymousAuthService } from './anonymous-auth.service';
import { AnonymousEducationalContentService } from './anonymous-educational-content.service';
import { AnonymousFeedbackService } from './anonymous-feedback.service';
import { AnonymousQuizService } from './anonymous-quiz.service';
import { AnonymousPuzzleService } from './anonymous-puzzle.service';
import { AnonymousCleanupService } from './anonymous-cleanup.service';
import { AnonymousAuthGuard } from './guards/anonymous-auth.guard';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret:
          configService.get('ANONYMOUS_TOKEN_SECRET') ||
          configService.get('ACCESS_TOKEN_SECRET'),
        signOptions: { expiresIn: '24h' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AnonymousModeController],
  providers: [
    AnonymousAuthService,
    AnonymousEducationalContentService,
    AnonymousFeedbackService,
    AnonymousQuizService,
    AnonymousPuzzleService,
    AnonymousCleanupService,
    AnonymousAuthGuard,
  ],
  exports: [AnonymousAuthService, AnonymousAuthGuard],
})
export class AnonymousModeModule {}
