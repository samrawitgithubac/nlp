import { Body, Controller, Get, Param, Post, Put, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags, ApiBody } from '@nestjs/swagger';
import { MammogramTestService } from './mammogram-test.service';
import { CreateMammogramTestDto } from './dto/create-mammogram-test.dto';
import { ManageConsentDto } from './dto/manage-consent.dto'; // Import the new DTO
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../auth/decorator/roles.decorator';
import { GetUser as User } from '../auth/decorator/get-user.decorator';
import { Role, InternalRole } from '../auth/enum/auth.enum';
import { AssignRadiologistDto } from './dto/assign-radiologist.dto';
import { AddImageUrlDto } from './dto/add-image-url.dto';
@ApiTags('Mammogram Test')
@Controller('mammogram-test')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class MammogramTestController {
  constructor(private readonly mammogramTestService: MammogramTestService) {}

  @Post('radiologist/patients/:patientId/mammogram-test')
  @Roles(Role.professional)
  @ApiOperation({ summary: 'Create a new mammogram test for a patient' })
  @ApiResponse({ status: 201, description: 'Mammogram test created successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden: Only radiologists can create tests' })
  @ApiResponse({ status: 409, description: 'Conflict: Annual test already exists' })
  @ApiResponse({ status: 400, description: 'Bad Request: Invalid examination date or patient' })
  async create(
    @Param('patientId') patientId: string,
    @Body() dto: CreateMammogramTestDto,
    @User() user: { id: string; role: { type: string } },
  ) {
    dto.patientId = patientId;
    return this.mammogramTestService.createMammogramTest(user.id, dto);
  }

  @Get('radiologist/patients/:patientId/mammogram-test')
  @Roles(Role.professional, Role.user)
  @ApiOperation({ summary: 'Get the latest mammogram test for a patient' })
  @ApiResponse({ status: 200, description: 'Latest mammogram test retrieved' })
  @ApiResponse({ status: 403, description: 'Forbidden: Unauthorized access' })
  @ApiResponse({ status: 404, description: 'Not Found: No test exists for this patient' })
  async getLatest(
    @Param('patientId') patientId: string,
    @User() user: { id: string; role: { type: string } },
  ) {
    return this.mammogramTestService.getLatestMammogramTest(patientId, user.id, user.role.type);
  }

  @Put('radiologist/patients/:patientId/mammogram-test/:testId')
  @Roles(Role.professional)
  @ApiOperation({ summary: 'Update a mammogram test (within 24 hours)' })
  @ApiResponse({ status: 200, description: 'Mammogram test updated successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden: Only radiologists can update tests or update window expired' })
  @ApiResponse({ status: 404, description: 'Not Found: Test not found' })
  @ApiResponse({ status: 400, description: 'Bad Request: Invalid examination date' })
  async update(
    @Param('testId', ParseIntPipe) testId: number,
    @Param('patientId') patientId: string,
    @Body() dto: CreateMammogramTestDto,
    @User() user: { id: string; role: { type: string } },
  ) {
    dto.patientId = patientId;
    return this.mammogramTestService.updateMammogramTest(testId, user.id, dto);
  }

  @Get('patient/mammogram-test')
  @Roles(Role.user)
  @ApiOperation({ summary: 'Get the logged-in patient’s latest mammogram test' })
  @ApiResponse({ status: 200, description: 'Latest mammogram test retrieved' })
  @ApiResponse({ status: 403, description: 'Forbidden: Only patients can access their own tests' })
  @ApiResponse({ status: 404, description: 'Not Found: No test exists for this patient' })
  async getPatientTest(@User() user: { id: string; role: { type: string } }) {
    return this.mammogramTestService.getLatestMammogramTest(user.id, user.id, user.role.type);
  }

 @Post('patient/assign-radiologist/:radiologistId')
@Roles(Role.user, Role.professional, InternalRole.admin)
@ApiOperation({ summary: 'Assign a radiologist to a patient with consent' })
@ApiResponse({ status: 201, description: 'Radiologist assigned successfully' })
@ApiResponse({ status: 403, description: 'Forbidden: Only users, professional, or admins can assign, or consent missing' })
@ApiResponse({ status: 400, description: 'Bad Request: Invalid radiologist or patient' })
@ApiResponse({ status: 409, description: 'Conflict: Radiologist already assigned to this patient' })
@ApiBody({ type: AssignRadiologistDto })
async assignRadiologist(
  @Param('radiologistId') radiologistId: string,
  @Body() body: AssignRadiologistDto,
  @User() user: { id: string; role: { type: string } },
) {
  return this.mammogramTestService.assignRadiologist(body.patientId, radiologistId, user.id);
}

  @Post('patient/consent')
  @Roles(Role.user)
  @ApiOperation({ summary: 'Grant or revoke consent for radiologist assignment' })
  @ApiResponse({ status: 201, description: 'Consent updated successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden: Only patients can manage their consent' })
  @ApiResponse({ status: 400, description: 'Bad Request: Invalid consent type' })
  @ApiBody({ type: ManageConsentDto }) // Add Swagger metadata
  async manageConsent(
    @Body() body: ManageConsentDto, // Use the DTO
    @User() user: { id: string; role: { type: string } },
  ) {
    return this.mammogramTestService.manageConsent(user.id, body.consentType, body.granted);
  }

  @Get('radiologists')
  @ApiOperation({ summary: 'Get list of available radiologists' })
  @ApiResponse({ status: 200, description: 'List of radiologists retrieved' })
  async getAvailableRadiologists() {
    return this.mammogramTestService.getAvailableRadiologists();
  }
  @Put('patient/mammogram-test/:testId/image-url')
  @Roles(Role.user)
  @ApiOperation({ summary: 'Add or update image URL for a mammogram test' })
  @ApiResponse({ status: 200, description: 'Image URL updated successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden: Only patients can add image URLs to their own tests' })
  @ApiResponse({ status: 404, description: 'Not Found: Test not found' })
  @ApiBody({ type: AddImageUrlDto })
  async addImageUrl(
    @Param('testId', ParseIntPipe) testId: number,
    @Body() dto: AddImageUrlDto,
    @User() user: { id: string; role: { type: string } },
  ) {
    return this.mammogramTestService.addImageUrl(testId, user.id, dto.imageUrl);
  }
}