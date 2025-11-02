import { Module } from '@nestjs/common';
import { PartnerModeController } from './partner-mode.controller';
import { PartnerModeService } from './partner-mode.service';

@Module({
  controllers: [PartnerModeController],
  providers: [PartnerModeService]
})
export class PartnerModeModule {}
