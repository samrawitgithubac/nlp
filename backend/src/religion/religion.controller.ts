import { Controller, Get, Post, Patch, Delete, Param, Query, Body, HttpStatus, UsePipes, ValidationPipe, NotFoundException, BadRequestException, ConflictException, InternalServerErrorException, UseGuards } from '@nestjs/common';
import { ReligionDto } from './dto/religion.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { ReligionService } from './religion.service';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { Public, Roles } from 'src/auth/decorator';
import { InternalRole } from 'src/auth/enum';

@ApiTags('Religion')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Controller('religion')
export class ReligionController {
    constructor(private readonly religionService: ReligionService) {}

    @Public()
    @Get()
    @ApiOperation({ summary: 'Get all religions' })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'cursor', required: false, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of religions returned' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No religions found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid limit parameter' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getAllReligions(
        @Query('limit') limit?: string,
        @Query('cursor') cursor?: string,
    ) {
        try {
            let parsedLimit = 10;
            if (limit !== undefined) {
                parsedLimit = Number(limit);
                if (isNaN(parsedLimit) || parsedLimit <= 0) {
                    throw new BadRequestException('Limit must be a positive number');
                }
            }
            return await this.religionService.getAllReligions(parsedLimit, cursor);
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
    @ApiOperation({ summary: 'Search religions by name' })
    @ApiQuery({ name: 'type', required: true, type: String })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'cursor', required: false, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of religions returned' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No religions found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid limit parameter' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getReligionByName(
        @Query('type') type: string,
        @Query('limit') limit?: string,
        @Query('cursor') cursor?: string,
    ) {
        try {
            if (!type) {
                throw new BadRequestException('Type is required');
            }
            let parsedLimit = 10;
            if (limit !== undefined) {
                parsedLimit = Number(limit);
                if (isNaN(parsedLimit) || parsedLimit <= 0) {
                    throw new BadRequestException('Limit must be a positive number');
                }
            }
            return await this.religionService.getReligionByName(type, parsedLimit, cursor);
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
    @ApiOperation({ summary: 'Get religion by id' })
    @ApiParam({ name: 'id', required: true })
    @ApiResponse({ status: HttpStatus.OK, description: 'Religion found' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Religion not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid ID parameter' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getReligionById(@Param('id') id: string) {
        try {
            return await this.religionService.getReligionById(id);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(InternalRole.admin)
    @Post()
    @ApiOperation({ summary: 'Create a new religion' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Religion created' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Religion with this type already exists' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Validation failed' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    async createReligion(@Body() religionDto: ReligionDto) {
        try {
            return await this.religionService.createReligion(religionDto.type);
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
    @ApiOperation({ summary: 'Update a religion' })
    @ApiParam({ name: 'id', required: true })
    @ApiResponse({ status: HttpStatus.OK, description: 'Religion updated' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Religion not found' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Another religion with this type already exists' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Validation failed' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    async updateReligion(
        @Param('id') id: string,
        @Body() religionDto: ReligionDto,
    ) {
        try {
            return await this.religionService.updateReligion(id, religionDto.type);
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
    @ApiOperation({ summary: 'Delete a religion' })
    @ApiParam({ name: 'id', required: true })
    @ApiResponse({ status: HttpStatus.OK, description: 'Religion deleted successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Religion not found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async deleteReligion(@Param('id') id: string) {
        try {
            return await this.religionService.deleteReligion(id);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }
}
