import { Module } from '@nestjs/common';
import { AgeGroupService } from './age-group.service';
import { AgeGroupController } from './age-group.controller';

@Module({
  providers: [AgeGroupService],
  controllers: [AgeGroupController]
})
export class AgeGroupModule {}
