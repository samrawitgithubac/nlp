import { Body, Controller, Delete, Get, HttpException, InternalServerErrorException, NotFoundException, Patch, Post, UseGuards } from '@nestjs/common';
import { FertilityTrackingTypeService } from './fertility-tracking-type.service';
import { GetUser, Public, Roles } from 'src/auth/decorator';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { InternalRole, Role } from 'src/auth/enum';
import { FertilityTrackingTypeDto } from './dto';
import { ConflictException, Param } from '@nestjs/common';

@ApiTags('fertility-tracking-type')
@ApiBearerAuth()
@UseGuards(JwtGuard, RoleModeGuard, VerificationGuard)
@Controller('fertility-tracking-type')
export class FertilityTrackingTypeController {
    constructor(private service: FertilityTrackingTypeService) {}

    @Public()
    @Get('all')
    @ApiOperation({ summary: 'Get all fertility tracking types' })
    @ApiResponse({
        status: 200,
        description: 'Returns all fertility tracking types',
    })
    @ApiResponse({
        status: 404,
        description: 'No fertility tracking types found',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    async getFertilityTrackingTypes() {
        try {
            return this.service.getFertilityTrackingTypes();
        } catch (error) {
            if (error instanceof HttpException) {
                throw new NotFoundException(error.message);
            }
            throw new InternalServerErrorException({
                message: 'An error occurred while fetching fertility tracking types',
                error: error.message || 'Unknown error',
            });
        }
    }

    @Roles(Role.user, Role.professional)
    @Get()
    @ApiOperation({ summary: 'Get fertility tracking types for the user' })
    @ApiResponse({
        status: 200,
        description: 'Returns the fertility tracking types for the user',
    })
    @ApiResponse({
        status: 404,
        description: 'Fertility tracking type not found for the user',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    async getFertilityTrackingType(@GetUser('id') userId: string) {
        try {
            return this.service.getFertilityTrackingType(userId);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw new NotFoundException(error.message);
            }
            throw new InternalServerErrorException({
                message: 'An error occurred while fetching fertility tracking type',
                error: error.message || 'Unknown error',
            });
        }
    }

    @Roles(Role.user, Role.professional)
    @Post()
    @ApiOperation({ summary: 'Select fertility tracking type for the user' })
    @ApiResponse({
        status: 201,
        description: 'Fertility tracking type created successfully',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    async selectFertilityTrackingType(
        @GetUser('id') userId: string,
        @Body() dto: FertilityTrackingTypeDto
    ) {
        try {
            return this.service.selectFertilityTrackingType(userId, dto.name);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw new NotFoundException(error.message);
            }
            throw new InternalServerErrorException({
                message: 'An error occurred while creating fertility tracking type',
                error: error.message || 'Unknown error',
            });
        }
    }

    @Roles(Role.user, Role.professional)
    @Delete('deselect')
    @ApiOperation({ summary: 'Deselect fertility tracking type for the user' })
    @ApiResponse({
        status: 200,
        description: 'Fertility tracking type deselected successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Fertility tracking type not selected for the user',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    async deselectFertilityTrackingType(@GetUser('id') userId: string) {
        try {
            return this.service.deselectFertilityTrackingType(userId);
        } catch (error) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException({
                message: 'An error occurred while deselecting fertility tracking type',
                error: error.message || 'Unknown error',
            });
        }
    }

    // Create fertility tracking type
    @Post('type')
    @Roles(InternalRole.admin)
    @ApiOperation({ summary: 'Create a new fertility tracking type (admin only)' })
    @ApiResponse({
        status: 201,
        description: 'Fertility tracking type created successfully',
    })
    @ApiResponse({
        status: 409,
        description: 'Fertility tracking type already exists',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    async createFertilityTrackingType(@Body() dto: FertilityTrackingTypeDto) {
        try {
            return await this.service.createFertilityTrackingType(dto.name);
        } catch (error) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException({
                message: 'An error occurred while creating fertility tracking type',
                error: error.message || 'Unknown error',
            });
        }
    }

    // Update fertility tracking type
    @Patch('type/:id')
    @Roles(InternalRole.admin)
    @ApiOperation({ summary: 'Update a fertility tracking type (admin only)' })
    @ApiResponse({
        status: 200,
        description: 'Fertility tracking type updated successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Fertility tracking type not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    async updateFertilityTrackingType(
        @Param('id') id: string,
        @Body() dto: FertilityTrackingTypeDto
    ) {
        try {
            return await this.service.updateFertilityTrackingType(id, dto.name);
        } catch (error) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException({
                message: 'An error occurred while updating fertility tracking type',
                error: error.message || 'Unknown error',
            });
        }
    }

    // Delete fertility tracking type
    @Delete('type/:id')
    @Roles(InternalRole.admin)
    @ApiOperation({ summary: 'Delete a fertility tracking type (admin only)' })
    @ApiResponse({
        status: 200,
        description: 'Fertility tracking type deleted successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Fertility tracking type not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    async deleteFertilityTrackingType(@Param('id') id: string) {
        try {
            return await this.service.deleteFertilityTrackingType(id);
        } catch (error) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException({
                message: 'An error occurred while deleting fertility tracking type',
                error: error.message || 'Unknown error',
            });
        }
    }
}
