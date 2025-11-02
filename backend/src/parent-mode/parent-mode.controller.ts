import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
    Query,
    HttpStatus,
    InternalServerErrorException,
    HttpException,
    Patch,
    UseGuards,
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiParam,
    ApiQuery,
    ApiBody,
    ApiBearerAuth,
} from '@nestjs/swagger';
import {
    SendParentCodeDto,
    BeParentDto,
    CreateChildInfoDto,
    UpdateChildInfoDto,
} from './dto/parent-mode.dto';
import { ParentModeService } from './parent-mode.service';
import { GetUser, Modes, Roles } from 'src/auth/decorator';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { Role, Mode } from 'src/auth/enum';

@ApiTags('Parent Mode')
@ApiBearerAuth()
@UseGuards( JwtGuard, VerificationGuard, RoleModeGuard)
@Roles(Role.user, Role.professional)
@Controller('parent-mode')
export class ParentModeController {
    constructor(private readonly parentModeService: ParentModeService) {}

    @Post('send-code')
    @Modes(Mode.ADOLESCENCE, Mode.ADULT)
    @ApiOperation({ summary: 'Send parent code to an email' })
    @ApiBody({ type: SendParentCodeDto })
    @ApiResponse({ status: HttpStatus.OK, description: 'Parent code sent successfully.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Failed to send parent code email.' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'User already has maximum number of parents.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async sendParentCode(@GetUser() user: any, @Body() dto: SendParentCodeDto) {
        try {
            return await this.parentModeService.sendParentCode(user.id, dto.email);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException();
        }
    }

    @Modes(Mode.PARENT)
    @Post('be-parent')
    @ApiOperation({ summary: 'Become a parent using a received code' })
    @ApiBody({ type: BeParentDto })
    @ApiResponse({ status: HttpStatus.OK, description: 'Parent relationship established successfully.' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Parent relation ship already existed between the users.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid or expired parent code.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async beParent(@GetUser() user: any, @Body() dto: BeParentDto) {
        try {
            return await this.parentModeService.beParent(user.id, dto.code);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException();
        }
    }

    @Modes(Mode.PARENT)
    @Get('children-relations')
    @ApiOperation({ summary: 'Get children for a parent (paginated)' })
    @ApiQuery({ name: 'limit', required: false, description: 'Number of items per page', type: Number })
    @ApiQuery({ name: 'cursor', required: false, description: 'Cursor id for pagination' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Children list returned.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No children found for this parent.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getChildren(
        @GetUser('id') parentId: string,
        @Query('limit') limit?: number,
        @Query('cursor') cursor?: string,
    ) {
        try {
            const l = limit ? Number(limit) : undefined;
            return await this.parentModeService.getChildren(parentId, l, cursor);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException();
        }
    }

    @Modes(Mode.PARENT)
    @Get('/children-relations/:relationId')
    @ApiOperation({ summary: 'Get specific child info for a parent' })
    @ApiParam({ name: 'relationId', required: true, description: 'relation id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Child info returned.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No parent-child relationship found.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getChildInfo(@GetUser('id') parentId: string, @Param('relationId') relationId: string) {
        try {
            return await this.parentModeService.getChildInfo(parentId, relationId);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException();
        }
    }

    @Modes(Mode.ADULT, Mode.ADOLESCENCE)
    @Get('parents')
    @ApiOperation({ summary: 'Get parent infos for the authenticated user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Parent infos returned.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No parent relationships found for this user.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getParentInfos(@GetUser('id') userId: string) {
        try {
            return await this.parentModeService.getParentInfos(userId);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException();
        }
    }

    @Modes(Mode.ADULT, Mode.ADOLESCENCE)
    @Get('/parents/:relationId')
    @ApiOperation({ summary: 'Get a specific parent info for a child' })
    @ApiParam({ name: 'relationId', required: true, description: 'Relation Id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Parent info returned.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No parent-child relationship found.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getParentInfo(@GetUser('id') childId: string, @Param('relationId') relationId: string) {
        try {
            return await this.parentModeService.getParentInfoById(childId, relationId);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException();
        }
    }

    @Modes(Mode.ADULT, Mode.ADOLESCENCE)
    @Delete('parents/:relationId')
    @ApiOperation({ summary: 'Remove a parent relation for the authenticated user' })
    @ApiParam({ name: 'relationId', required: true, description: 'Relation Id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Parent relationship removed successfully.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No parent relationship found for this user.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async removeParentRelation(@GetUser('id') userId: string, @Param('relationId') relationId: string) {
        try {
            return await this.parentModeService.removeParentRelation(userId, relationId);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException();
        }
    }

    @Modes(Mode.PARENT)
    @Delete('children-relations/:relationId')
    @ApiOperation({ summary: 'Remove a child relation from a parent' })
    @ApiParam({ name: 'relationId', required: true, description: 'Relation Id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Parent-child relationship removed successfully.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No parent-child relationship found.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async removeChildRelation(@GetUser('id') parentId: string, @Param('relationId') relationId: string) {
        try {
            return await this.parentModeService.removeChildRelation(parentId, relationId);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException();
        }
    }

    @Modes(Mode.PARENT)
    @Get('children')
    @ApiOperation({ summary: 'Get children records for a parent' })
    @ApiQuery({ name: 'limit', required: false, description: 'Number of items', type: Number })
    @ApiQuery({ name: 'cursor', required: false, description: 'Cursor id for pagination' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Children records returned.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No children found for this parent.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getUserChildrenInfos(
        @GetUser('id') parentId: string,
        @Query('limit') limit?: number,
        @Query('cursor') cursor?: string,
    ) {
        try {
            const l = limit ? Number(limit) : undefined;
            return await this.parentModeService.getUserChildrenInfos(parentId, l, cursor);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException();
        }
    }

    @Modes(Mode.PARENT)
    @Get('children/:childId')
    @ApiOperation({ summary: 'Get a child record by id for a parent' })
    @ApiParam({ name: 'childId', required: true, description: 'Child record id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Child record returned.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No child found for this parent with the given ID.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getChildInfoById(@GetUser('id') parentId: string, @Param('childId') childId: string) {
        try {
            return await this.parentModeService.getChildInfoById(parentId, childId);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException();
        }
    }

    @Modes(Mode.PARENT)
    @Post('children')
    @ApiOperation({ summary: 'Create a child info record for a parent' })
    @ApiBody({ type: CreateChildInfoDto })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Child created successfully.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async createChildInfo(@GetUser('id') parentId: string, @Body() dto: CreateChildInfoDto) {
        try {
            return await this.parentModeService.createChildInfo(parentId, dto);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException();
        }
    }

    @Modes(Mode.PARENT)
    @Patch('children/:childId')
    @ApiOperation({ summary: 'Update a child info record for a parent' })
    @ApiParam({ name: 'childId', required: true, description: 'Child id to update' })
    @ApiBody({ type: UpdateChildInfoDto })
    @ApiResponse({ status: HttpStatus.OK, description: 'Child updated successfully.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No child found for this parent with the given ID.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async updateChildInfo(
        @GetUser('id') parentId: string,
        @Param('childId') childId: string,
        @Body() dto: UpdateChildInfoDto,
    ) {
        try {
            // service expects CreateChildInfoDto in the provided code for update; the DTO shapes are compatible
            return await this.parentModeService.updateChildInfo(parentId, childId, dto as any);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException();
        }
    }

    @Modes(Mode.PARENT)
    @Delete('children/:childId')
    @ApiOperation({ summary: 'Delete a child info record for a parent' })
    @ApiParam({ name: 'childId', required: true, description: 'Child id to delete' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Child info deleted successfully.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No child found for this parent with the given ID.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async deleteChildInfo(@GetUser('id') parentId: string, @Param('childId') childId: string) {
        try {
            return await this.parentModeService.deleteChildInfo(parentId, childId);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException();
        }
    }
}