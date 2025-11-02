import { Module } from '@nestjs/common';
import { AdditionalUserInfoController } from './additional-user-info.controller';
import { AdditionalUserInfoService } from './additional-user-info.service';

@Module({
  controllers: [AdditionalUserInfoController],
  providers: [AdditionalUserInfoService]
})
export class AdditionalUserInfoModule {}
