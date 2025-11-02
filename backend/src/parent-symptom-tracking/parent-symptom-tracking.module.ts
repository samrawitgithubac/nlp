import { Module } from '@nestjs/common';
import { ParentSymptomTrackingController } from './parent-symptom-tracking.controller';
import { ParentSymptomTrackingService } from './parent-symptom-tracking.service';

@Module({
  controllers: [ParentSymptomTrackingController],
  providers: [ParentSymptomTrackingService]
})
export class ParentSymptomTrackingModule {}
