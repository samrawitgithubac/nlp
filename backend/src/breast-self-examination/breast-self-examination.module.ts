import { Module } from '@nestjs/common';
import { BreastSelfExaminationService } from './breast-self-examination.service';
import { BreastSelfExaminationController } from './breast-self-examination.controller';

@Module({
  providers: [BreastSelfExaminationService],
  controllers: [BreastSelfExaminationController]
})
export class BreastSelfExaminationModule {}
