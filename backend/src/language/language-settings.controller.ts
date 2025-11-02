
import { Controller, Get, Post, Patch, Delete, Body, UseGuards, Param } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { LanguageSettingsService } from './language-settings.service';
import { CreateLanguageDto, UpdateUserLanguageDto } from './dto/language.dto';
import { GetUser } from '../auth/decorator/get-user.decorator';
import { JwtGuard } from '../auth/guard/jwt.guard';
import { VerificationGuard } from '../auth/guard/verification.guard';
import { RoleModeGuard as RolesGuard } from '../auth/guard/roles-modes.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { InternalRole } from '../auth/enum/auth.enum';

@ApiTags('Language Settings')
@Controller('language-settings')
@UseGuards(JwtGuard, VerificationGuard)
@ApiBearerAuth()
export class LanguageSettingsController {
  constructor(private readonly languageSettingsService: LanguageSettingsService) {}

  @Get('available')
  @ApiOperation({ summary: 'Get list of available languages' })
  @ApiResponse({ status: 200, description: 'Available languages retrieved' })
  async getAvailableLanguages() {
    return this.languageSettingsService.getAvailableLanguages();
  }

  @Get('user')
  @ApiOperation({ summary: 'Get current user language preference' })
  @ApiResponse({ status: 200, description: 'User language retrieved' })
  async getUserLanguage(@GetUser('id') userId: string) {
    return this.languageSettingsService.getUserLanguage(userId);
  }

  @Patch('user')
  @ApiOperation({ summary: 'Update user language preference' })
  @ApiResponse({ status: 200, description: 'User language updated' })
  async updateUserLanguage(
    @GetUser('id') userId: string,
    @Body() dto: UpdateUserLanguageDto,
  ) {
    return this.languageSettingsService.updateUserLanguage(userId, dto);
  }

  @Post('admin')
  @UseGuards(RolesGuard)
  @Roles(InternalRole.admin)
  @ApiOperation({ summary: 'Add a new language (Admin only)' })
  @ApiResponse({ status: 201, description: 'Language added successfully' })
  async addLanguage(@Body() dto: CreateLanguageDto) {
    return this.languageSettingsService.addLanguage(dto);
  }

  @Delete('admin/:name')
  @UseGuards(RolesGuard)
  @Roles(InternalRole.admin)
  @ApiOperation({ summary: 'Remove a language (Admin only)' })
  @ApiResponse({ status: 200, description: 'Language removed successfully' })
  async removeLanguage(@Param('name') name: string) {
    return this.languageSettingsService.removeLanguage(name);
  }
}