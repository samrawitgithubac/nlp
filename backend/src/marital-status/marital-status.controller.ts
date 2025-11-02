import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Param,
    Query,
    Body,
    HttpStatus,
    InternalServerErrorException,
    BadRequestException,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { MaritalStatusService } from './marital-status.service';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { Public, Roles } from 'src/auth/decorator';
import { InternalRole } from 'src/auth/enum';
import { MaritalStatusDto } from './dto/marital-status.dto';

@ApiTags('Marital Status')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Controller('marital-status')
export class MaritalStatusController {
    constructor(private readonly maritalStatusService: MaritalStatusService) {}

    @Public()
    @Get()
    @ApiOperation({ summary: 'Get all marital statuses' })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'cursor', required: false, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of marital statuses' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No marital statuses found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid limit parameter' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getAllMaritalStatuses(
        @Query('limit') limit?: string,
        @Query('cursor') cursor?: string,
    ) {
        let parsedLimit = 10;
        if (limit !== undefined) {
            parsedLimit = Number(limit);
            if (isNaN(parsedLimit) || parsedLimit <= 0) {
                throw new BadRequestException('Limit must be a positive number');
            }
        }
        try {
            return await this.maritalStatusService.getAllMaritalStatuses(parsedLimit, cursor);
        } catch (error) {
            if (
                error instanceof NotFoundException ||
                error instanceof BadRequestException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Public()
    @Get('search')
    @ApiOperation({ summary: 'Search marital statuses by type' })
    @ApiQuery({ name: 'type', required: true, type: String })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'cursor', required: false, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of marital statuses' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No marital statuses found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid limit parameter' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getMaritalStatusByType(
        @Query('type') type: string,
        @Query('limit') limit?: string,
        @Query('cursor') cursor?: string,
    ) {
        if (!type) {
            throw new BadRequestException('Type query parameter is required');
        }
        let parsedLimit = 10;
        if (limit !== undefined) {
            parsedLimit = Number(limit);
            if (isNaN(parsedLimit) || parsedLimit <= 0) {
                throw new BadRequestException('Limit must be a positive number');
            }
        }
        try {
            return await this.maritalStatusService.getMaritalStatusByType(type, parsedLimit, cursor);
        } catch (error) {
            if (
                error instanceof NotFoundException ||
                error instanceof BadRequestException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    
    @Public()
    @Get(':id')
    @ApiOperation({ summary: 'Get marital status by ID' })
    @ApiParam({ name: 'id', required: true })
    @ApiResponse({ status: HttpStatus.OK, description: 'Marital status found' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Marital status not found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getMaritalStatusById(@Param('id') id: string) {
        try {
            return await this.maritalStatusService.getMaritalStatusById(id);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(InternalRole.admin)
    @Post()
    @ApiOperation({ summary: 'Create a new marital status' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Marital status created' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Marital status with this type already exists' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Validation failed' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async createMaritalStatus(@Body() dto: MaritalStatusDto) {
        try {
            return await this.maritalStatusService.createMaritalStatus(dto.type);
        } catch (error) {
            if (
                error instanceof ConflictException ||
                error instanceof BadRequestException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(InternalRole.admin)
    @Patch(':id')
    @ApiOperation({ summary: 'Update a marital status' })
    @ApiParam({ name: 'id', required: true })
    @ApiResponse({ status: HttpStatus.OK, description: 'Marital status updated' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Marital status not found' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Another marital status with this type already exists' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Validation failed' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async updateMaritalStatus(@Param('id') id: string, @Body() dto: MaritalStatusDto) {
        try {
            return await this.maritalStatusService.updateMaritalStatus(id, dto.type);
        } catch (error) {
            if (
                error instanceof NotFoundException ||
                error instanceof ConflictException ||
                error instanceof BadRequestException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(InternalRole.admin)
    @Delete(':id')
    @ApiOperation({ summary: 'Delete a marital status' })
    @ApiParam({ name: 'id', required: true })
    @ApiResponse({ status: HttpStatus.OK, description: 'Marital status deleted successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Marital status not found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async deleteMaritalStatus(@Param('id') id: string) {
        try {
            return await this.maritalStatusService.deleteMaritalStatus(id);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }
}