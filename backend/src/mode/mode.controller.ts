import { Controller, Get, Post, Put, Delete, Param, Query, Body, HttpStatus, Res, InternalServerErrorException, NotFoundException, ConflictException, UseGuards, HttpException } from '@nestjs/common';
import { ModeService } from './mode.service';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { InternalRole, Role } from 'src/auth/enum';
import { GetUser, Roles } from 'src/auth/decorator';
import { ModeDto, SelectModeDto } from './dto/mode.dto';

@ApiBearerAuth()
@ApiTags('Mode')
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Controller('mode')
export class ModeController {
    constructor(private readonly modeService: ModeService) {}

    @Get()
    @ApiOperation({ summary: 'Get all modes' })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'cursor', required: false, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of modes returned' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No modes found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getAllModes(
        @Query('limit') limit: string,
        @Query('cursor') cursor?: string,
    ) {
        try {
            const result = await this.modeService.getAllModes(limit ? Number(limit) : 10, cursor);
            return result;
        } catch (error) {
            if (
                error instanceof NotFoundException 
            ) {
                throw error;
            }
            throw new InternalServerErrorException('Internal server error');
        }
    }

    @Get('search')
    @ApiOperation({ summary: 'Get modes by name' })
    @ApiQuery({ name: 'name', required: true, type: String })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'cursor', required: false, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Modes returned' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No modes found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getModesByName(
        @Query('name') name: string,
        @Query('limit') limit: string,
        @Query('cursor') cursor?: string,
    ) {
        try {
            const result = await this.modeService.getModesByName(name, limit ? Number(limit) : 10, cursor);
            return result;
        } catch (error) {
            if (
                error instanceof NotFoundException 
            ) {
                throw error;
            }
            throw new InternalServerErrorException('Internal server error');
        }
    }
    
    @Get(':id')
    @ApiOperation({ summary: 'Get mode by ID' })
    @ApiParam({ name: 'id', required: true, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Mode returned' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Mode not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getModeById(@Param('id') id: string, @Res() res: Response) {
        try {
            const mode = await this.modeService.getModeById(id);
            return res.status(HttpStatus.OK).json(mode);
        } catch (error) {
            if (
                error instanceof NotFoundException 
            ) {
                throw error;
            }
            throw new InternalServerErrorException('Internal server error');
        }
    }

    @Roles(InternalRole.admin)
    @Post()
    @ApiOperation({ summary: 'Create a new mode' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Mode created' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Mode already exists' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async createMode(@Body() dto: ModeDto, @Res() res: Response) {
        try {
            const mode = await this.modeService.createMode(dto.name);
            return res.status(HttpStatus.CREATED).json(mode);
        } catch (error) {
            if (
                error instanceof ConflictException
            ) {
                throw error;
            }
            throw new InternalServerErrorException('Internal server error');
        }
    }

    @Roles(InternalRole.admin)
    @Put(':id')
    @ApiOperation({ summary: 'Update a mode' })
    @ApiParam({ name: 'id', required: true, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Mode updated' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Mode not found' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Mode with this name already exists' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async updateMode(@Param('id') id: string, @Body() dto: ModeDto, @Res() res: Response) {
        try {
            const mode = await this.modeService.updateMode(id, dto.name);
            return res.status(HttpStatus.OK).json(mode);
        } catch (error) {
            if (
                error instanceof NotFoundException ||
                error instanceof ConflictException
            ) {
                throw error;
            }
            throw new InternalServerErrorException('Internal server error');
        }
    }

    @Roles(InternalRole.admin)
    @Delete(':id')
    @ApiOperation({ summary: 'Delete a mode' })
    @ApiParam({ name: 'id', required: true, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Mode deleted successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Mode not found' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Cannot delete mode associated with users' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async deleteMode(@Param('id') id: string, @Res() res: Response) {
        try {
            const result = await this.modeService.deleteMode(id);
            return res.status(HttpStatus.OK).json(result);
        } catch (error) {
            if (
                error instanceof HttpException
            ) {
                throw error;
            }
            throw new InternalServerErrorException('Internal server error');
        }
    }

    @Roles(Role.user, Role.professional)
    @Post('select')
    @ApiOperation({ summary: 'Select modes for a user' })
    @ApiBody({ type: SelectModeDto })
    @ApiResponse({ status: HttpStatus.OK, description: 'Modes selected successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'One or more modes not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async selectModesForUser(
        @GetUser('id') userId: string,
        @Body() dto: SelectModeDto,
    ) {
        try {
            return await this.modeService.selectModesForUser(userId, dto.modeIds);
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException('Internal server error');
        }
    }

    @Roles(Role.user, Role.professional)
    @Post('deselect')
    @ApiOperation({ summary: 'Deselect modes for a user' })
    @ApiBody({ type: SelectModeDto })
    @ApiResponse({ status: HttpStatus.OK, description: 'Modes deselected successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'One or more user modes not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async deselectModesForUser(
        @GetUser('id') userId: string,
        @Body() dto: SelectModeDto,
    ) {
        try {
            return await this.modeService.deselectModesForUser(userId, dto.modeIds);
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException('Internal server error');
        }
    }
}
