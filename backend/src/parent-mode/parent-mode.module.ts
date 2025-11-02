import { Module } from '@nestjs/common';
import { ParentModeController } from './parent-mode.controller';
import { ParentModeService } from './parent-mode.service';

@Module({
  controllers: [ParentModeController],
  providers: [ParentModeService]
})
export class ParentModeModule {}
