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
    ConflictException,
    NotFoundException,
    UseGuards,
} from '@nestjs/common';
import { ProfessionService } from './profession.service';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { ProfessionDto } from './dto/profession.dto';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { Public, Roles } from 'src/auth/decorator';
import { InternalRole } from 'src/auth/enum';

@ApiTags('Profession')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Controller('profession')
export class ProfessionController {
    constructor(private readonly professionService: ProfessionService) {}

    @Public()
    @Get()
    @ApiOperation({ summary: 'Get all professions' })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Number of professions to return' })
    @ApiQuery({ name: 'cursor', required: false, type: String, description: 'Cursor for pagination' })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of professions' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Not Found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal Server Error' })
    async getAllProfessions(
        @Query('limit') limit?: string,
        @Query('cursor') cursor?: string,
    ) {
        try {
            const limitNum = limit ? parseInt(limit, 10) : 10;
            return await this.professionService.getAllProfessions(limitNum, cursor);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Public()
    @Get('search')
    @ApiOperation({ summary: 'Search professions by name' })
    @ApiQuery({ name: 'name', required: true, type: String })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'cursor', required: false, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Professions found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Not Found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal Server Error' })
    async getProfessionByName(
        @Query('name') name: string,
        @Query('limit') limit?: string,
        @Query('cursor') cursor?: string,
    ) {
        try {
            const limitNum = limit ? parseInt(limit, 10) : 10;
            return await this.professionService.getProfessionByName(name, limitNum, cursor);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }
    
    @Public()
    @Get(':id')
    @ApiOperation({ summary: 'Get profession by ID' })
    @ApiParam({ name: 'id', required: true, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Profession found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Not Found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal Server Error' })
    async getProfessionById(@Param('id') id: string) {
        try {
            return await this.professionService.getProfessionById(id);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(InternalRole.admin)
    @Post()
    @ApiOperation({ summary: 'Create a new profession' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Profession created' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Conflict' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal Server Error' })
    async createProfession(@Body() dot: ProfessionDto) {
        try {
            return await this.professionService.createProfession(dot.name);
        } catch (error) {
            if (error instanceof ConflictException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(InternalRole.admin)
    @Patch(':id')
    @ApiOperation({ summary: 'Update a profession' })
    @ApiParam({ name: 'id', required: true, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Profession updated' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Not Found' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Conflict' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal Server Error' })
    async updateProfession(
        @Param('id') id: string,
        @Body() dto: ProfessionDto,
    ) {
        try {
            return await this.professionService.updateProfession(id, dto.name);
        } catch (error) {
            if (error instanceof ConflictException || error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(InternalRole.admin)
    @Delete(':id')
    @ApiOperation({ summary: 'Delete a profession' })
    @ApiParam({ name: 'id', required: true, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Profession deleted' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Not Found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal Server Error' })
    async deleteProfession(@Param('id') id: string) {
        try {
            return await this.professionService.deleteProfession(id);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }
}
