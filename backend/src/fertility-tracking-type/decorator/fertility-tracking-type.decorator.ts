import { SetMetadata } from "@nestjs/common";

export const FertilityTrackingType = (type: string) => SetMetadata('type', type);