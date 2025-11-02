import { Module } from '@nestjs/common';
import { CervicalQuestionService } from './cervical-question.service';
import { CervicalQuestionController } from './cervical-question.controller';

@Module({
  providers: [CervicalQuestionService],
  controllers: [CervicalQuestionController]
})
export class CervicalQuestionModule {}
