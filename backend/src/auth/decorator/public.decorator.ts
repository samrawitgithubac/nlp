import { applyDecorators, SetMetadata } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';

// Define a custom metadata key
export const IS_PUBLIC_KEY = 'isPublic';

// Create the @Public() decorator
export function Public() {
    return applyDecorators(
      SetMetadata(IS_PUBLIC_KEY, true), // Exclude authentication requirement in Swagger
    );
  }