import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
  HttpStatus,
} from '@nestjs/common';
import { FertilityTrackingMethodService } from './fertility-tracking-method.service';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import {
  CreateMethodRequestDTO,
  UpdateMethodRequestDTO,
  CreateTopicRequestDTO,
  UpdateTopicRequestDTO,
  CreateSubtopicRequestDTO,
  UpdateSubtopicRequestDTO,
} from './dto';
import { InternalRole, Role } from 'src/auth/enum';
import { Roles } from 'src/auth/decorator';

@ApiTags('Fertility Tracking Method')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Controller('fertility-tracking-method')
export class FertilityTrackingMethodController {
  constructor(
    private readonly fertilityTrackingMethodService: FertilityTrackingMethodService,
  ) {}

  @ApiOperation({ summary: 'Get all fertility tracking methods' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Methods fetched successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'No methods found',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Get()
  getAllMethods() {
    return this.fertilityTrackingMethodService.getAllMethods();
  }

  @ApiOperation({
    summary: 'Get a specific fertility tracking method with details',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Method details fetched successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Method not found',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Get(':methodId')
  getMethodById(@Param('methodId', ParseIntPipe) methodId: number) {
    return this.fertilityTrackingMethodService.getMethodById(methodId);
  }

  @ApiOperation({ summary: 'Create a new fertility tracking method' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Method created successfully',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Method already exists',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Roles(InternalRole.admin, InternalRole.medicalTeam)
  @Post()
  createMethod(@Body() dto: CreateMethodRequestDTO) {
    return this.fertilityTrackingMethodService.createMethod(dto);
  }

  @ApiOperation({ summary: 'Update a fertility tracking method' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Method updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Method not found',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Roles(InternalRole.admin, InternalRole.medicalTeam)
  @Patch(':methodId')
  updateMethod(
    @Param('methodId', ParseIntPipe) methodId: number,
    @Body() dto: UpdateMethodRequestDTO,
  ) {
    return this.fertilityTrackingMethodService.updateMethod(methodId, dto);
  }

  @ApiOperation({ summary: 'Delete a fertility tracking method' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Method deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Method not found',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Delete(':methodId')
  deleteMethod(@Param('methodId', ParseIntPipe) methodId: number) {
    return this.fertilityTrackingMethodService.deleteMethod(methodId);
  }

  @ApiOperation({ summary: 'Create a topic for a fertility tracking method' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Topic created successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Method not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Topic already exists',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Roles(InternalRole.admin, InternalRole.medicalTeam)
  @Post(':methodId/topics')
  createTopic(
    @Param('methodId', ParseIntPipe) methodId: number,
    @Body() dto: CreateTopicRequestDTO,
  ) {
    return this.fertilityTrackingMethodService.createTopic(methodId, dto);
  }

  @ApiOperation({ summary: 'Update a topic' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Topic updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Topic or method not found',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Roles(InternalRole.admin, InternalRole.medicalTeam)
  @Patch(':methodId/topics/:topicId')
  updateTopic(
    @Param('methodId', ParseIntPipe) methodId: number,
    @Param('topicId', ParseIntPipe) topicId: number,
    @Body() dto: UpdateTopicRequestDTO,
  ) {
    return this.fertilityTrackingMethodService.updateTopic(
      methodId,
      topicId,
      dto,
    );
  }

  @ApiOperation({ summary: 'Delete a topic' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Topic deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Topic or method not found',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Roles(InternalRole.admin, InternalRole.medicalTeam)
  @Delete(':methodId/topics/:topicId')
  deleteTopic(
    @Param('methodId', ParseIntPipe) methodId: number,
    @Param('topicId', ParseIntPipe) topicId: number,
  ) {
    return this.fertilityTrackingMethodService.deleteTopic(methodId, topicId);
  }

  @ApiOperation({ summary: 'Create a subtopic for a topic' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Subtopic created successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Topic or method not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Subtopic already exists',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Roles(InternalRole.admin, InternalRole.medicalTeam)
  @Post(':methodId/topics/:topicId/subtopics')
  createSubtopic(
    @Param('methodId', ParseIntPipe) methodId: number,
    @Param('topicId', ParseIntPipe) topicId: number,
    @Body() dto: CreateSubtopicRequestDTO,
  ) {
    return this.fertilityTrackingMethodService.createSubtopic(
      methodId,
      topicId,
      dto,
    );
  }

  @ApiOperation({ summary: 'Update a subtopic' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Subtopic updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Subtopic, topic, or method not found',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Roles(InternalRole.admin, InternalRole.medicalTeam)
  @Patch(':methodId/topics/:topicId/subtopics/:subtopicId')
  updateSubtopic(
    @Param('methodId', ParseIntPipe) methodId: number,
    @Param('topicId', ParseIntPipe) topicId: number,
    @Param('subtopicId', ParseIntPipe) subtopicId: number,
    @Body() dto: UpdateSubtopicRequestDTO,
  ) {
    return this.fertilityTrackingMethodService.updateSubtopic(
      methodId,
      topicId,
      subtopicId,
      dto,
    );
  }

  @ApiOperation({ summary: 'Delete a subtopic' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Subtopic deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Subtopic, topic, or method not found',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Roles(InternalRole.admin, InternalRole.medicalTeam)
  @Delete(':methodId/topics/:topicId/subtopics/:subtopicId')
  deleteSubtopic(
    @Param('methodId', ParseIntPipe) methodId: number,
    @Param('topicId', ParseIntPipe) topicId: number,
    @Param('subtopicId', ParseIntPipe) subtopicId: number,
  ) {
    return this.fertilityTrackingMethodService.deleteSubtopic(
      methodId,
      topicId,
      subtopicId,
    );
  }
}
