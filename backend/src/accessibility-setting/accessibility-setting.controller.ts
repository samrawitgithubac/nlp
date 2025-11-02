import { Body, Controller, Delete, ForbiddenException, Get, HttpStatus, NotFoundException, Patch, Post, UseGuards } from '@nestjs/common';
import { AccessibilitySettingService } from './accessibility-setting.service';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtGuard } from 'src/auth/guard';
import { VerificationGuard } from 'src/auth/guard/verification.guard';
import { GetUser } from 'src/auth/decorator';
import { AccessibilitySettingDto } from './dto';

@ApiTags('Accessibility Settings')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard)
@Controller('accessibility-setting')
export class AccessibilitySettingController {
    constructor(private service: AccessibilitySettingService) {}

    @ApiOperation({ summary: 'Get accessibility setting for user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Records fetched successfully' })
    @ApiResponse({status: HttpStatus.NOT_FOUND, description: "data not found"})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get()
    async getAccessibilitySettings(@GetUser('id') userId: string) {
        const response = this.service.getAccessibilitySettings(userId);
        if (response instanceof NotFoundException) {
            return new NotFoundException('No accessibility settings found');
        }
        return response;
    }

    @ApiOperation({ summary: 'Create accessibility setting for user' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Record created successfully' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Data already exists for this date.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Post()
    async createAccessibilitySetting(@GetUser('id') userId: string, @Body() accessibilitySettingDto: AccessibilitySettingDto) {
        const response = this.service.createAccessibilitySetting(userId, accessibilitySettingDto);
        if (response  instanceof ForbiddenException) {
            return new ForbiddenException('Data already exists');
        }
        return response;
    }

    @ApiOperation({ summary: 'Update accessibility setting for user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record updated successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Record not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Patch()
    async updateAccessibilitySetting(@GetUser('id') userId: string, @Body() accessibilitySettingDto: AccessibilitySettingDto) {
        const response = this.service.updateAccessibilitySetting(userId, accessibilitySettingDto);
        if (response instanceof NotFoundException) {
            return new NotFoundException('Accessibility setting not found');
        }
        return response;
    }


    @ApiOperation({ summary: 'Delete accessibility setting for user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record deleted successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Record not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Delete()
    async deleteAccessibilitySetting(@GetUser('id') userId: string) {
        const response = this.service.deleteAccessibilitySetting(userId);
        if (response instanceof NotFoundException) {
            return new NotFoundException('Accessibility setting not found');
        }
        return response;
    }
}
