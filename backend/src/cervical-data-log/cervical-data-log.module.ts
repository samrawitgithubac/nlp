import { Module } from '@nestjs/common';
import { CervicalDataLogController } from './cervical-data-log.controller';
import { CervicalDataLogService } from './cervical-data-log.service';

@Module({
  controllers: [CervicalDataLogController],
  providers: [CervicalDataLogService]
})
export class CervicalDataLogModule {}
