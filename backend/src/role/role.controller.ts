import { ConflictException, Controller, NotFoundException, HttpStatus, ParseIntPipe, DefaultValuePipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { RoleService } from './role.service';
import {
    Get,
    Post,
    Put,
    Delete,
    Param,
    Query,
    Body,
    InternalServerErrorException,
} from '@nestjs/common';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { Public, Roles } from 'src/auth/decorator';
import { InternalRole } from 'src/auth/enum';
import { RoleDto } from './dto';

@ApiBearerAuth()
@ApiTags('Roles')
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Controller('role')
export class RoleController {
    constructor(private readonly roleService: RoleService) { }

    @Public()
    @Get()
    @ApiOperation({ summary: 'Get all roles' })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'cursor', required: false, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of roles returned' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No roles found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getRoles(@Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number, @Query('cursor') cursor?: string) {
        try {
            return await this.roleService.getRoles(limit, cursor);
        } catch (error) {
            if (
                error instanceof NotFoundException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Public()
    @Get('search')
    @ApiOperation({ summary: 'Get roles by type' })
    @ApiQuery({ name: 'type', required: true, type: String })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'cursor', required: false, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Roles returned' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No roles found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getRoleByType(
        @Query('type') type: string,
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,
        @Query('cursor') cursor?: string,
    ) {
        try {
            return await this.roleService.getRoleByType(type, limit, cursor);
        } catch (error) {
            if (
                error instanceof NotFoundException
            ) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Public()
    @Get(':id')
    @ApiOperation({ summary: 'Get role by ID' })
    @ApiParam({ name: 'id', required: true, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Role returned' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Role not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getRoleById(@Param('id') id: string) {
        try {
            return await this.roleService.getRoleById(id);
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
    @ApiOperation({ summary: 'Create a new role' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Role created' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Role already exists' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async createRole(@Body() dto: RoleDto) {
        try {
            return await this.roleService.createRole(dto.type);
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
    @ApiOperation({ summary: 'Update a role' })
    @ApiParam({ name: 'id', required: true, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Role updated' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Role not found' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Role with this type already exists' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async updateRole(@Param('id') id: string, @Body() dto: RoleDto) {
        try {
            return await this.roleService.updateRole(id, dto.type);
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
    @ApiOperation({ summary: 'Delete a role' })
    @ApiParam({ name: 'id', required: true, type: String })
    @ApiResponse({ status: HttpStatus.OK, description: 'Role deleted successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Role not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async deleteRole(@Param('id') id: string) {
        try {
            return await this.roleService.deleteRole(id);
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