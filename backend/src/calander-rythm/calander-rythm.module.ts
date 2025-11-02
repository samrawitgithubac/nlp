import { Module } from '@nestjs/common';
import { CalanderRythmService } from './calander-rythm.service';
import { CalanderRythmController } from './calander-rythm.controller';

@Module({
    providers: [CalanderRythmService],
    controllers: [CalanderRythmController]
})
export class CalanderRythmModule {}
