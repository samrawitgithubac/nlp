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
    NotFoundException,
    ConflictException,
    UseGuards,
    ParseIntPipe,
    DefaultValuePipe,
} from '@nestjs/common';
import { AgeGroupService } from './age-group.service';
import { CreateAgeGroupDto, UpdateAgeGroupDto } from './dto';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiQuery,
    ApiParam,
    ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { Roles } from 'src/auth/decorator';
import { InternalRole } from 'src/auth/enum';

@ApiBearerAuth()
@ApiTags('Age Group')
@UseGuards( JwtGuard, VerificationGuard, RoleModeGuard)
@Roles(InternalRole.admin)
@Controller('age-group')
export class AgeGroupController {
    constructor(private readonly ageGroupService: AgeGroupService) {}

    @Get()
    @ApiOperation({ summary: 'Get all age groups' })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'cursor', required: false, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of age groups' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No age groups found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getAllAgeGroups(
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,
        @Query('cursor') cursor?: string,
    ) {
        try {
            return await this.ageGroupService.getAllAgeGroups(
                limit,
                cursor,
            );
        } catch (error) {
            if (
                error instanceof NotFoundException ||
                error instanceof BadRequestException ||
                error instanceof ConflictException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Get('search')
    @ApiOperation({ summary: 'Search age groups by name' })
    @ApiQuery({ name: 'name', required: true, type: String })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'cursor', required: false, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of age groups' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No age groups found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getAgeGroupsByName(
        @Query('name') name: string,
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,
        @Query('cursor') cursor?: string,
    ) {
        try {
            return await this.ageGroupService.getAgeGroupsByName(
                name,
                limit,
                cursor,
            );
        } catch (error) {
            if (
                error instanceof NotFoundException ||
                error instanceof BadRequestException ||
                error instanceof ConflictException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get age group by id' })
    @ApiParam({ name: 'id', required: true, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Age group found' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Age group not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getAgeGroupById(@Param('id') id: string) {
        try {
            return await this.ageGroupService.getAgeGroupById(id);
        } catch (error) {
            if (
                error instanceof NotFoundException ||
                error instanceof BadRequestException ||
                error instanceof ConflictException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Post()
    @ApiOperation({ summary: 'Create a new age group' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Age group created' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Conflict' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async createAgeGroup(@Body() dto: CreateAgeGroupDto) {
        try {
            return await this.ageGroupService.createAgeGroup(dto);
        } catch (error) {
            if (
                error instanceof NotFoundException ||
                error instanceof BadRequestException ||
                error instanceof ConflictException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update an age group' })
    @ApiParam({ name: 'id', required: true, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Age group updated' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Age group not found' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Conflict' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async updateAgeGroup(
        @Param('id') id: string,
        @Body() dto: UpdateAgeGroupDto,
    ) {
        try {
            return await this.ageGroupService.updateAgeGroup(id, dto);
        } catch (error) {
            if (
                error instanceof NotFoundException ||
                error instanceof BadRequestException ||
                error instanceof ConflictException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete an age group' })
    @ApiParam({ name: 'id', required: true, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Age group deleted successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Age group not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async deleteAgeGroup(@Param('id') id: string) {
        try {
            return await this.ageGroupService.deleteAgeGroup(id);
        } catch (error) {
            if (
                error instanceof NotFoundException ||
                error instanceof BadRequestException ||
                error instanceof ConflictException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }
}
