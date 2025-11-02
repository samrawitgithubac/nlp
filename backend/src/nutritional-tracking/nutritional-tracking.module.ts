import { Module } from '@nestjs/common';
import { NutritionalTrackingService } from './nutritional-tracking.service';
import { NutritionalTrackingController } from './nutritional-tracking.controller';

@Module({
  providers: [NutritionalTrackingService],
  controllers: [NutritionalTrackingController]
})
export class NutritionalTrackingModule {}
