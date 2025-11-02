import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class TranslationService {
  private translations: Record<string, any> = {};
  private filePath = path.join(process.cwd(), 'translations.json');

  constructor() {
    this.loadTranslations();
  }

  private async loadTranslations() {
    try {
      const data = await fs.readFile(this.filePath, 'utf-8');
      this.translations = JSON.parse(data);
    } catch (error) {
      throw new BadRequestException('Failed to load translations file');
    }
  }

  private async saveTranslations() {
    try {
      await fs.writeFile(this.filePath, JSON.stringify(this.translations, null, 2), 'utf-8');
    } catch (error) {
      throw new BadRequestException('Failed to save translations file');
    }
  }

  getTranslation(lang: string, key: string): string {
    if (!lang || !key) {
      throw new BadRequestException('Language and key are required');
    }
    const keys = key.split('.');
    let value = this.translations[lang];

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        value = this.translations['en'];
        for (const fallbackK of keys) {
          if (value && typeof value === 'object' && fallbackK in value) {
            value = value[fallbackK];
          } else {
            throw new NotFoundException(`Translation not found for key: ${key} in language: ${lang}`);
          }
        }
      }
    }

    return value as string;
  }

  async updateTranslation(lang: string, key: string, value: string): Promise<{ message: string }> {
    if (!lang || !key || !value) {
      throw new BadRequestException('Language, key, and value are required');
    }
    if (!key.includes('.')) {
      throw new BadRequestException('Key must use dot notation (e.g., module.category.key)');
    }

    const keys = key.split('.');
    if (!this.translations[lang]) {
      this.translations[lang] = {};
    }

    let current = this.translations[lang];
    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i];
      if (!current[k] || typeof current[k] !== 'object') {
        current[k] = {};
      }
      current = current[k];
    }

    current[keys[keys.length - 1]] = value;
    await this.saveTranslations();
    return { message: 'Translation updated successfully' };
  }

  getAllTranslations(): Record<string, any> {
    return this.translations;
  }
}