import { Test, TestingModule } from '@nestjs/testing';
import { LifestyleTrackingService } from './lifestyle-tracking.service';

describe('LifestyleTrackingService', () => {
  let service: LifestyleTrackingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LifestyleTrackingService],
    }).compile();

    service = module.get<LifestyleTrackingService>(LifestyleTrackingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
