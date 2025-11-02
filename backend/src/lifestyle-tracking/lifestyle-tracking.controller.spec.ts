import { Test, TestingModule } from '@nestjs/testing';
import { LifestyleTrackingController } from './lifestyle-tracking.controller';

describe('LifestyleTrackingController', () => {
  let controller: LifestyleTrackingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LifestyleTrackingController],
    }).compile();

    controller = module.get<LifestyleTrackingController>(LifestyleTrackingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
