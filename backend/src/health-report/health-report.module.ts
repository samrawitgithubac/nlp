import { Module } from '@nestjs/common';
import { HealthReportController } from './health-report.controller';
import { HealthReportService } from './health-report.service';

@Module({
  controllers: [HealthReportController],
  providers: [HealthReportService],
  exports: [HealthReportService],
})
export class HealthReportModule {}
