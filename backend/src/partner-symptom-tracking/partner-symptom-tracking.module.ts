import { Module } from '@nestjs/common';
import { PartnerSymptomTrackingController } from './partner-symptom-tracking.controller';
import { PartnerSymptomTrackingService } from './partner-symptom-tracking.service';

@Module({
  controllers: [PartnerSymptomTrackingController],
  providers: [PartnerSymptomTrackingService]
})
export class PartnerSymptomTrackingModule {}
