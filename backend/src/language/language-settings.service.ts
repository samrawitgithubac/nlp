
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLanguageDto, UpdateUserLanguageDto } from './dto/language.dto';

@Injectable()
export class LanguageSettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAvailableLanguages() {
    const languages = await this.prisma.languageOption.findMany({
      select: { name: true },
      orderBy: { name: 'asc' },
    });
    return languages.map(lang => lang.name);
  }

  async getUserLanguage(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { preferredLanguage: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return { preferredLanguage: user.preferredLanguage || 'English' };
  }

  async updateUserLanguage(userId: string, dto: UpdateUserLanguageDto) {
    const available = await this.prisma.languageOption.findUnique({
      where: { name: dto.language },
    });
    if (!available) throw new BadRequestException('Invalid language option');

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { preferredLanguage: dto.language },
      select: { preferredLanguage: true },
    });
    return updated;
  }

  async addLanguage(dto: CreateLanguageDto) {
    const existing = await this.prisma.languageOption.findUnique({
      where: { name: dto.name },
    });
    if (existing) throw new BadRequestException('Language already exists');

    return this.prisma.languageOption.create({
      data: { name: dto.name },
    });
  }

  async removeLanguage(name: string) {
    const existing = await this.prisma.languageOption.findUnique({
      where: { name },
    });
    if (!existing) throw new NotFoundException('Language not found');

    // Check if any users are using this language
    const usersUsing = await this.prisma.user.count({
      where: { preferredLanguage: name },
    });
    if (usersUsing > 0) {
      throw new BadRequestException('Cannot remove language in use by users');
    }

    await this.prisma.languageOption.delete({
      where: { name },
    });
    return { message: 'Language removed successfully' };
  }
}