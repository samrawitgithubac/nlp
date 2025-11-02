import {
  Controller,
  Post,
  Body,
  Get,
  Patch,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import * as Multer from 'multer';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { VerificationService } from './verification.service';
import { CreateDocumentDto, UpdateStatusDto } from './dto/verification.dto';
import { GetUser } from '../auth/decorator/get-user.decorator';
import { JwtGuard } from '../auth/guard/jwt.guard';
import { VerificationGuard } from '../auth/guard/verification.guard';
import { RoleModeGuard as RolesGuard } from '../auth/guard/roles-modes.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { InternalRole, Role } from '../auth/enum/auth.enum';

@ApiTags('Verification')
@Controller('verification')
@UseGuards(JwtGuard, VerificationGuard)
@ApiBearerAuth()
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @Post('documents')
  @UseGuards(RolesGuard)
  @Roles(Role.professional)
  @UseInterceptors(FileInterceptor('file')) // Ensure this is present
  @ApiConsumes('multipart/form-data') // Tells Swagger it's multipart
  @ApiBody({
    description: 'Submit a verification document with optional description',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary', // This enables the file picker in Swagger
          description: 'The document file (e.g., PDF, image)',
        },
        documentType: {
          type: 'string',
          enum: ['LICENSE', 'CERTIFICATE', 'ID_PROOF', 'OTHER'], // From your DocumentType enum
          description: 'Type of document',
          example: 'LICENSE',
        },
        description: {
          type: 'string',
          description: 'Optional description of the document',
          example: 'Medical license from 2023',
        },
      },
      required: ['file', 'documentType'], // Enforce requirements
    },
  })
  @ApiOperation({
    summary:
      'Submit a verification document (Medical staff/Religious consultants only)',
  })
  @ApiResponse({ status: 201, description: 'Document submitted successfully' })
  async submitDocument(
    @GetUser('id') userId: string,
    @UploadedFile() file: Multer.File,
    @Body() dto: CreateDocumentDto,
  ) {
    return this.verificationService.submitDocument(userId, file, dto);
  }

  @Get('pending-staff')
  @UseGuards(RolesGuard)
  @Roles(InternalRole.admin)
  @ApiOperation({
    summary:
      'Get list of pending medical staff/religious consultants (Admin only)',
  })
  @ApiResponse({ status: 200, description: 'Pending staff list retrieved' })
  async getPendingStaff(@Query('profession') profession?: string) {
    return this.verificationService.getPendingStaff(profession);
  }

  @Get('staff/:id/documents')
  @UseGuards(RolesGuard)
  @Roles(InternalRole.admin)
  @ApiOperation({
    summary: 'Get documents for a specific staff member (Admin only)',
  })
  @ApiResponse({ status: 200, description: 'Documents retrieved' })
  async getStaffDocuments(@Param('id') staffId: string) {
    return this.verificationService.getStaffDocuments(staffId);
  }

  @Patch('staff/:id/status')
  @UseGuards(RolesGuard)
  @Roles(InternalRole.admin)
  @ApiOperation({ summary: 'Update staff approval status (Admin only)' })
  @ApiResponse({ status: 200, description: 'Status updated' })
  async updateStatus(
    @Param('id') staffId: string,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.verificationService.updateStatus(staffId, dto);
  }
}
