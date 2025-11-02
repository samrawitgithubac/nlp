import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { TranslationService } from './translation.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiProperty } from '@nestjs/swagger';
import { JwtGuard, RoleModeGuard as RolesGuard } from '../auth/guard';
import { Roles } from '../auth/decorator';
import { InternalRole } from '../auth/enum';
import { IsString, IsNotEmpty } from 'class-validator';

class UpdateTranslationDto {
  @ApiProperty({ description: 'Language code (e.g., or, en, es)', example: 'or' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ description: 'Translation key (dot notation, e.g., educational.mainCategory.health)', example: 'educational.mainCategory.health' })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({ description: 'Translated value', example: 'Fayyaa' })
  @IsString()
  @IsNotEmpty()
  value: string;
}

@ApiTags('Translations')
@Controller('translations')
@ApiBearerAuth()
@UseGuards(JwtGuard)
export class TranslationController {
  constructor(private readonly translationService: TranslationService) {}

  @Get()
  @ApiOperation({ summary: 'Get all translations (for frontend)' })
  @ApiResponse({ status: 200, description: 'All translations returned' })
  async getAllTranslations() {
    return this.translationService.getAllTranslations();
  }

  @Patch('update')
  @UseGuards(RolesGuard)
  @Roles(InternalRole.admin)
  @ApiOperation({ summary: 'Add or update a translation (Admin only)' })
  @ApiResponse({ status: 200, description: 'Translation updated' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiBody({ type: UpdateTranslationDto })
  async updateTranslation(@Body() dto: UpdateTranslationDto) {
    return this.translationService.updateTranslation(dto.lang, dto.key, dto.value);
  }
}