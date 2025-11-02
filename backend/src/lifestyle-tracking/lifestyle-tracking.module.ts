import { Module } from '@nestjs/common';
import { LifestyleTrackingController } from './lifestyle-tracking.controller';
import { LifestyleTrackingService } from './lifestyle-tracking.service';

@Module({
  controllers: [LifestyleTrackingController],
  providers: [LifestyleTrackingService],
  exports: [LifestyleTrackingService],
})
export class LifestyleTrackingModule {}
