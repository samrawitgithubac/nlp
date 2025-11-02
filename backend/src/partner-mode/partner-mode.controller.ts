import {
    Body,
    Controller,
    Delete,
    Get,
    HttpException,
    HttpStatus,
    InternalServerErrorException,
    Patch,
    Post,
    BadRequestException,
    UseGuards,
} from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import {
    SendCodeDto,
    BePartnerDto,
    CreatePartnerInfoDto,
    UpdatePartnerInfoDto,
} from './dto/partner-mode.dto';
import { PartnerModeService } from './partner-mode.service';
import { GetUser, Modes, Roles } from 'src/auth/decorator';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { Role, Mode } from 'src/auth/enum';

@ApiTags('Partner Mode')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Roles(Role.user, Role.professional)
@Controller('partner-mode')
export class PartnerModeController {
    constructor(private readonly service: PartnerModeService) {}

    @Modes(Mode.ADULT)
    @Post('send-code')
    @ApiOperation({ summary: 'Send partner code to an email' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Partner code sent successfully.',
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Bad request.',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized.',
    })
    @ApiResponse({
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        description: 'Internal server error.',
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description:
            'User already has a partner. To send a new code, please remove the existing partner first.',
    })
    async sendCode(
        @GetUser('id') userId: string,
        @Body() dto: SendCodeDto,
    ) {
        try {
            return await this.service.sendCodeToPartner(userId, dto.email);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException(err?.message || 'Internal server error');
        }
    }

    @Modes(Mode.PARTNER)
    @Post('be-partner')
    @ApiOperation({ summary: 'Accept a partner invitation using a code' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Partner relationship established successfully.',
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Invalid or expired partner code. Or Bad request.',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized.',
    })
    @ApiResponse({
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        description: 'Internal server error.',
    })
    async bePartner(
        @GetUser('id') userId: string,
        @Body() dto: BePartnerDto,
    ) {
        try {
            return await this.service.bePartner(userId, dto.code);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException(err?.message || 'Internal server error');
        }
    }

    @Modes(Mode.PARTNER, Mode.ADULT)
    @Get('partner')
    @ApiOperation({ summary: 'Get the partner informatin in the partner relationship' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Partner information returned.',
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Bad request.',
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'No partner relationship found.',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized.',
    })
    @ApiResponse({
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        description: 'Internal server error.',
    })
    async getPartnerInfo(@GetUser('id') userId: string) {
        try {
            return await this.service.getPartnerInfo(userId);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException(err?.message || 'Internal server error');
        }
    }

    @Modes(Mode.PARTNER, Mode.ADULT)
    @Delete('partner-relation')
    @ApiOperation({ summary: 'Remove the partner relationship for the current user' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Partner relationship removed successfully.',
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'No partner relationship found for this user.',
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Bad request.',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized.',
    })
    @ApiResponse({
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        description: 'Internal server error.',
    })
    async removePartnerRelation(@GetUser('id') userId: string) {
        try {
            return await this.service.removePartnerRelation(userId);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException(err?.message || 'Internal server error');
        }
    }

    @Modes(Mode.PARTNER)
    @Get('info')
    @ApiOperation({ summary: 'Get partner information for the current user' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Partner information returned.',
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'No partner information found for this user.',
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Bad request.',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized.',
    })
    @ApiResponse({
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        description: 'Internal server error.',
    })
    async getUserPartnerInfo(@GetUser('id') userId: string) {
        try {
            return await this.service.getUserPartnerInfo(userId);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException(err?.message || 'Internal server error');
        }
    }

    @Modes(Mode.PARTNER)
    @Post('info')
    @ApiOperation({ summary: 'Create partner information for the current user' })
    @ApiResponse({
        status: HttpStatus.CREATED,
        description: 'Partner information created successfully.',
    })
    @ApiResponse({
        status: HttpStatus.CONFLICT,
        description:
            'Partner information already exists or user already has a partner.',
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Bad Request.',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized.',
    })
    @ApiResponse({
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        description: 'Internal server error.',
    })
    async createPartnerInfo(
        @GetUser('id') userId: string,
        @Body() dto: CreatePartnerInfoDto,
    ) {
        try {
            return await this.service.createPartnerInfo(userId, dto);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException(err?.message || 'Internal server error');
        }
    }

    @Modes(Mode.PARTNER)
    @Patch('info')
    @ApiOperation({ summary: 'Update partner information for the current user' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Partner information updated successfully.',
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'No partner information found for this user.',
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Bad request.',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized.',
    })
    @ApiResponse({
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        description: 'Internal server error.',
    })
    async updatePartnerInfo(
        @GetUser('id') userId: string,
        @Body() dto: UpdatePartnerInfoDto,
    ) {
        try {
            return await this.service.updatePartnerInfo(userId, dto);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException(err?.message || 'Internal server error');
        }
    }

    @Modes(Mode.PARTNER)
    @Delete('info')
    @ApiOperation({ summary: 'Delete partner information for the current user' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Partner information deleted successfully.',
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'No partner information found for this user.',
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Bad request.',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized.',
    })
    @ApiResponse({
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        description: 'Internal server error.',
    })
    async deletePartnerInfo(@GetUser('id') userId: string) {
        try {
            return await this.service.deletePartnerInfo(userId);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException(err?.message || 'Internal server error');
        }
    }
}