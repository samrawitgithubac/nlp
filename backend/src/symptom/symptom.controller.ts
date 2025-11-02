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
import { SymptomService } from './symptom.service';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtGuard, RoleModeGuard, VerificationGuard } from '../auth/guard';
import { Roles, GetUser } from '../auth/decorator';
import { Role } from '../auth/enum';
import {
  CreateSymptomEntryRequestDTO,
  UpdateSymptomEntryRequestDTO,
} from './dto';

@ApiTags('Symptom Tracking')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Roles(Role.user, Role.professional)
@Controller('symptom')
export class SymptomController {
  constructor(private readonly service: SymptomService) {}

  @ApiOperation({ summary: 'Get all symptom categories' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Categories fetched successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'No categories found',
  })
  @Get('categories')
  getAllCategories() {
    return this.service.getAllCategories();
  }

  @ApiOperation({ summary: 'Get all symptom types for a category' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Symptom types fetched successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Category not found',
  })
  @Get('categories/:categoryId/types')
  getSymptomTypesByCategory(
    @Param('categoryId', ParseIntPipe) categoryId: number,
  ) {
    return this.service.getSymptomTypesByCategory(categoryId);
  }

  @ApiOperation({ summary: 'Get all symptom entries for user' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Records fetched successfully',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
  @Get('entries')
  getUserEntries(@GetUser('id') userId: string) {
    return this.service.getUserEntries(userId);
  }

  @ApiOperation({ summary: 'Get a specific symptom entry by id' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Record fetched successfully',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
  @Get('entries/:id')
  getEntryById(
    @GetUser('id') userId: string,
    @Param('id', ParseIntPipe) entryId: number,
  ) {
    return this.service.getEntryById(userId, entryId);
  }

  @ApiOperation({ summary: 'Create a new symptom entry' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Record created successfully',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Invalid intensity, symptom type, or category',
  })
  @Post('entries')
  createEntry(
    @GetUser('id') userId: string,
    @Body() dto: CreateSymptomEntryRequestDTO,
  ) {
    return this.service.createEntry(userId, dto);
  }

  @ApiOperation({ summary: 'Update a symptom entry' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Record updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Record not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Invalid intensity, symptom type, or category',
  })
  @Patch('entries/:id')
  updateEntry(
    @GetUser('id') userId: string,
    @Param('id', ParseIntPipe) entryId: number,
    @Body() dto: UpdateSymptomEntryRequestDTO,
  ) {
    return this.service.updateEntry(userId, entryId, dto);
  }

  @ApiOperation({ summary: 'Delete a symptom entry' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Record deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Record not found',
  })
  @Delete('entries/:id')
  deleteEntry(
    @GetUser('id') userId: string,
    @Param('id', ParseIntPipe) entryId: number,
  ) {
    return this.service.deleteEntry(userId, entryId);
  }
}