import { Module } from '@nestjs/common';
import { FitnessTrackingService } from './fitness-tracking.service';
import { FitnessTrackingController } from './fitness-tracking.controller';

@Module({
  providers: [FitnessTrackingService],
  controllers: [FitnessTrackingController]
})
export class FitnessTrackingModule {}
