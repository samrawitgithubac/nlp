import { Module } from '@nestjs/common';
import { AccessibilitySettingService } from './accessibility-setting.service';
import { AccessibilitySettingController } from './accessibility-setting.controller';

@Module({
  providers: [AccessibilitySettingService],
  controllers: [AccessibilitySettingController]
})
export class AccessibilitySettingModule {}
