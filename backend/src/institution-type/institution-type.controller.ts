import {
    Controller,
    Get,
    Query,
    Param,
    Post,
    Body,
    Put,
    Delete,
    HttpStatus,
    InternalServerErrorException,
    BadRequestException,
    ConflictException,
    NotFoundException,
    UseGuards,
} from '@nestjs/common';
import { InstitutionTypeService } from './institution-type.service';
import { ReligionDto } from '../religion/dto/religion.dto';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiQuery,
    ApiParam,
    ApiBadRequestResponse,
    ApiInternalServerErrorResponse,
    ApiNotFoundResponse,
    ApiConflictResponse,
    ApiBearerAuth,
} from '@nestjs/swagger';
import { Public, Roles } from 'src/auth/decorator';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { InternalRole } from 'src/auth/enum';
import { InstitutionTypeDto } from './dto/institution-type.dto';

@ApiTags('Institution Type')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Controller('institution-type')
export class InstitutionTypeController {
    constructor(private readonly institutionTypeService: InstitutionTypeService) {}

    @Public()
    @Get()
    @ApiOperation({ summary: 'Get all institution types' })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'cursor', required: false, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of institution types' })
    @ApiNotFoundResponse({ description: 'No institution types found' })
    @ApiBadRequestResponse({ description: 'Invalid limit parameter' })
    @ApiInternalServerErrorResponse({ description: 'Internal server error' })
    async getAllInstitutionTypes(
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
            return await this.institutionTypeService.getAllInstitutionTypes(parsedLimit, cursor);
        } catch (error) {
            if (
                error instanceof BadRequestException ||
                error instanceof NotFoundException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Public()
    @Get('search')
    @ApiOperation({ summary: 'Search institution types by name' })
    @ApiQuery({ name: 'name', required: true, type: String })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'cursor', required: false, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of institution types' })
    @ApiNotFoundResponse({ description: 'No institution types found' })
    @ApiBadRequestResponse({ description: 'Invalid limit parameter' })
    @ApiInternalServerErrorResponse({ description: 'Internal server error' })
    async getInstitutionTypeByName(
        @Query('name') name: string,
        @Query('limit') limit?: string,
        @Query('cursor') cursor?: string,
    ) {
        if (!name) {
            throw new BadRequestException('Name query parameter is required');
        }
        let parsedLimit = 10;
        if (limit !== undefined) {
            parsedLimit = Number(limit);
            if (isNaN(parsedLimit) || parsedLimit <= 0) {
                throw new BadRequestException('Limit must be a positive number');
            }
        }
        try {
            return await this.institutionTypeService.getInstitutionTypeByName(name, parsedLimit, cursor);
        } catch (error) {
            if (
                error instanceof BadRequestException ||
                error instanceof NotFoundException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Public()
    @Get(':id')
    @ApiOperation({ summary: 'Get institution type by id' })
    @ApiParam({ name: 'id', required: true, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Institution type found' })
    @ApiNotFoundResponse({ description: 'Institution type not found' })
    @ApiInternalServerErrorResponse({ description: 'Internal server error' })
    async getInstitutionTypeById(@Param('id') id: string) {
        try {
            return await this.institutionTypeService.getInstitutionTypeById(id);
        } catch (error) {
            if (
                error instanceof NotFoundException 
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(InternalRole.admin)
    @Post()
    @ApiOperation({ summary: 'Create institution type' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Institution type created' })
    @ApiConflictResponse({ description: 'Institution type already exists' })
    @ApiBadRequestResponse({ description: 'Invalid input' })
    @ApiInternalServerErrorResponse({ description: 'Internal server error' })
    async createInstitutionType(@Body() dto: InstitutionTypeDto) {
        try {
            return await this.institutionTypeService.createInstitutionType(dto.name);
        } catch (error) {
            if (
                error instanceof ConflictException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(InternalRole.admin)
    @Put(':id')
    @ApiOperation({ summary: 'Update institution type' })
    @ApiParam({ name: 'id', required: true, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Institution type updated' })
    @ApiNotFoundResponse({ description: 'Institution type not found' })
    @ApiConflictResponse({ description: 'Another institution type with this name already exists' })
    @ApiBadRequestResponse({ description: 'Invalid input' })
    @ApiInternalServerErrorResponse({ description: 'Internal server error' })
    async updateInstitutionType(@Param('id') id: string, @Body() dto: InstitutionTypeDto) {
        try {
            return await this.institutionTypeService.updateInstitutionType(id, dto.name);
        } catch (error) {
            if (
                error instanceof NotFoundException ||
                error instanceof ConflictException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(InternalRole.admin)
    @Delete(':id')
    @ApiOperation({ summary: 'Delete institution type' })
    @ApiParam({ name: 'id', required: true, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Institution type deleted successfully' })
    @ApiNotFoundResponse({ description: 'Institution type not found' })
    @ApiInternalServerErrorResponse({ description: 'Internal server error' })
    async deleteInstitutionType(@Param('id') id: string) {
        try {
            return await this.institutionTypeService.deleteInstitutionType(id);
        } catch (error) {
            if (
                error instanceof NotFoundException 
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }
}
