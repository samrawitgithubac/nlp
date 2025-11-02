import { BadRequestException, Body, ConflictException, Controller, HttpException, HttpStatus, InternalServerErrorException, Post, UseGuards } from '@nestjs/common';
import { AdditionalUserInfoService } from './additional-user-info.service';
import { GetUser, Roles } from 'src/auth/decorator';
import { AdditionalUserInfoDto, RequiredUserInfo } from './dto';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { Role } from 'src/auth/enum';

@ApiTags('Additional User Info')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Controller('additional-user-info')
export class AdditionalUserInfoController {
    constructor (private service: AdditionalUserInfoService) {}

    @Roles(Role.user)
    @ApiOperation({ summary: 'Create additional user info' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Additional user info created successfully.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request. Please check the input data.' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Additional user info already exists for this user. Try updating it instead.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error occurred while creating additional user info.' })
    @Post()
    async createAdditionalUserInfo(@GetUser('id') userId: string, @Body() dto: AdditionalUserInfoDto) {
        try {
            return await this.service.createAdditionalUserInfo(userId, dto);
        } catch (error) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Internal server error occurred while creating additional user info.'+ error.message);
        }
    }

    @Roles(Role.user)
    @ApiOperation({ summary: 'Create required user info' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Required user info created successfully.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request. Please check the input data.' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Required user info already exists for this user. Try updating it instead.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error occurred while creating required user info.' })
    @Post('required')
    async createRequiredUserInfo(@GetUser('id') userId: string, @Body() dto: RequiredUserInfo) {
        try {
            return await this.service.createRequiredUserInfo(userId, dto);
        } catch (error) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Internal server error occurred while creating required user info.' + error.message);
        }
    }


    // @Roles(Role.professional)
    // @ApiOperation({ summary: 'Create additional professional user info' })
    // @ApiResponse({ status: HttpStatus.CREATED, description: 'Additional professional user info created successfully.' })
    // @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request. Please check the input data.' })
    // @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Additional professional user info already exists for this user. Try updating it instead.' })
    // @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error occurred while creating additional professional user info.' })
    // @Post('medical-staff')
    // async createOrUpdateAdditionalMedicalUserInfo(@GetUser('id') userId: string, @Body() dto: AdditionalProfessionalUserInfo) {
    //     try {
    //         return await this.service.createOrUpdateAdditionalProfessionalUserInfo(userId, dto);
    //     }
    //     catch (error) {
    //         if (error instanceof HttpException) throw error;
    //         throw new InternalServerErrorException('Internal server error occurred while creating additional user info.'+error.message);
    //     }   
    // }

    // @Roles(Role.institution)
    // @ApiOperation({ summary: 'Create additional institution info' })
    // @ApiResponse({ status: HttpStatus.CREATED, description: 'Additional institution info created successfully.' })
    // @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request. Please check the input data.' })
    // @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Additional institution info already exists for this user. Try updating it instead.' })
    // @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error occurred while creating additional institution info.' })
    // @Post('institution')
    // async createOrUpdateAdditionalInstitutionInfo(@GetUser('id') userId: string, @Body() dto: AdditionalInstitutionInfoDto) {
    //     try {
    //         return await this.service.createOrUpdateAdditionalInstitutionInfo(userId, dto);
    //     } catch (error) {
    //         if (error instanceof (BadRequestException || ConflictException)) throw error;
    //         throw new InternalServerErrorException('Internal server error occurred while creating additional institution info.');
    //     }
    // }
}
