import { Module } from '@nestjs/common';
import { LanguageSettingsService } from './language-settings.service';
import { LanguageSettingsController } from './language-settings.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [LanguageSettingsController],
  providers: [LanguageSettingsService, PrismaService],
})
export class LanguageSettingsModule {}