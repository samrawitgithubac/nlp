import { Body, Controller, Delete, Get, HttpStatus, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ServiceService } from './service.service';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { GetUser, Roles } from 'src/auth/decorator';
import { InternalRole, Role } from 'src/auth/enum';
import Api from 'twilio/lib/rest/Api';
import { ServiceDto, ServiceId, ServiceNames } from './dto';

@ApiTags('Service')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Roles(Role.professional, Role.institution, InternalRole.admin)
@Controller('service')
export class ServiceController {
    constructor(private service: ServiceService) { }

    @Roles(InternalRole.admin)
    @Get()
    @ApiOperation({ summary: 'Get all services' })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of services' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No services found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request.' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getAllServices() {
        return this.service.getAllServices();
    }

    @Roles(Role.professional, Role.institution, InternalRole.admin)
    @Get('search')
    @ApiOperation({ summary: 'Get services by name' })
    @ApiQuery({ name: 'name', type: String, required: true, description: 'Service name to search' })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of matching services' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No services found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request.' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getServicesByname(@Query('name') name: string) {
        return this.service.getServicesByname(name);
    }

    @Roles(InternalRole.admin)
    @Get(':id')
    @ApiOperation({ summary: 'Get service by ID' })
    @ApiParam({ name: 'id', type: String, description: 'Service ID' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Service details' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Service not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request.' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getServiceById(@Param('id') id: string) {
        return this.service.getServiceById(id);
    }

    @Roles(Role.professional)
    @Get('medical-staff/services')
    @ApiOperation({ summary: 'Get services for professional user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of services for professional' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'professional not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request.' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getServicesForprofessional(@GetUser('id') userId: string) {
        return this.service.getServicesForprofessional(userId);
    }

    @Roles(Role.institution)
    @Get('institution/services')
    @ApiOperation({ summary: 'Get services for institution user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of services for institution' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Institution not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request.' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getServicesForInstitution(@GetUser('id') institutionId: string) {
        return this.service.getServicesForInstitution(institutionId);
    }

    @Roles(Role.professional)
    @Post('medical-user/services')
    @ApiOperation({ summary: 'Add services for professional user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Services added for professional' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'professional not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request.' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async addServiceForprofessional(
        @GetUser('id') userId: string,
        @Body() dto: ServiceNames,
    ) {
        return this.service.addServiceForprofessional(userId, dto.serviceNames);
    }

    @Roles(Role.institution)
    @Post('institution/services')
    @ApiOperation({ summary: 'Add services for institution user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Services added for institution' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Institution not found' })
    async addServiceForInstitution(
        @GetUser('id') institutionId: string,
        @Body() dto: ServiceNames,
    ) {
        return this.service.addServiceForInstitution(institutionId, dto.serviceNames);
    }

    @Roles(Role.professional)
    @Delete('medical-user/services')
    @ApiOperation({ summary: 'Remove services from professional user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Services removed from professional' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Services not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request.' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async removeServiceFromprofessional(
        @GetUser('id') userId: string,
        @Body() dto: ServiceId,
    ) {
        return this.service.removeServiceFromprofessional(userId, dto.serviceIds);
    }

    @Roles(Role.institution)
    @Delete('institution/services')
    @ApiOperation({ summary: 'Remove services from institution user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Services removed from institution' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Services not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request.' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async removeServiceFromInstitution(
        @GetUser('id') institutionId: string,
        @Body() dto: ServiceId,
    ) {
        return this.service.removeServiceFromInstitution(institutionId, dto.serviceIds);
    }

    @Roles(InternalRole.admin)
    @Post()
    @ApiOperation({ summary: 'Create a new service' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Service created' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Service already exists' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request.' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async createService(@Body() dto: ServiceDto) {
        return this.service.createService(dto.name);
    }

    @Roles(InternalRole.admin)
    @Patch(':id')
    @ApiOperation({ summary: 'Update a service' })
    @ApiParam({ name: 'id', type: String, description: 'Service ID' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Service updated' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Service not found' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Service name already in use' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request.' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async updateService(@Param('id') id: string, @Body() dto: ServiceDto) {
        return this.service.updateService(id, dto.name);
    }

    @Roles(InternalRole.admin)
    @Delete(':id')
    @ApiOperation({ summary: 'Delete a service' })
    @ApiParam({ name: 'id', type: String, description: 'Service ID' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Service deleted successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Service not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request.' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async deleteService(@Param('id') id: string) {
        return this.service.deleteService(id);
    }
}
