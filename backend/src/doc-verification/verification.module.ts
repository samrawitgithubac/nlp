import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { VerificationService } from './verification.service';
import { VerificationController } from './verification.controller';
import { PrismaService } from '../prisma/prisma.service';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Module({
  imports: [
    MulterModule.register({
      storage: diskStorage({
        destination: './uploads/verification-documents', // Create this folder in your project root
        filename: (req, file, callback) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          callback(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit per file
    }),
  ],
  controllers: [VerificationController],
  providers: [VerificationService, PrismaService],
})
export class VerificationModule {}