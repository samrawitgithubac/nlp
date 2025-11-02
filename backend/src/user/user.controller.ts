import { Body, Controller, Delete, Get, HttpStatus, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { Institution, User } from '@prisma/client';
import { GetUser, Roles } from 'src/auth/decorator';
import { JwtGuard } from 'src/auth/guard/jwt.guard';
import { UserService } from './user.service';
import {
  changePasswordDto,
  UpdateInstitutionDto,
  UpdateLocationDto,
  UpdateProfessionalDto,
  UpdateUserDto,
} from './dto';
import { VerificationGuard } from 'src/auth/guard/verification.guard';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RoleModeGuard } from 'src/auth/guard';
import { Role } from 'src/auth/enum';

@ApiTags('User')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Roles(Role.user, Role.professional, Role.institution)
@Controller('users')
export class UserController {
  constructor(private userService: UserService) { }

  @ApiOperation({ summary: 'Get user info' })
  @ApiResponse({ status: HttpStatus.OK, description: 'User info fetched successfully' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, user not found, email or phone number not verified' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
  @Roles(Role.user, Role.professional, Role.institution)
  @Get('me')
  async getme(@GetUser() user: any) {
    return this.userService.getUserById(user.id, user.role.type);
  }

  @ApiOperation({ summary: 'Get personal user by id' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Personal user info fetched successfully' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, user not found, email or phone number not verified' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @Get('personal-user/:id')
  async getPersonalUserById(@Param('id') id: string) {
    return this.userService.getPersonalUserById(id);
  }

  @ApiOperation({ summary: 'Search personal users by name, email or phone' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Personal users fetched successfully' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, user not found, email or phone number not verified' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
  @ApiQuery({ name: 'search', description: 'Search term (name, email or phone)', required: true })
  @ApiQuery({ name: 'limit', description: 'Number of results to return', required: false })
  @ApiQuery({ name: 'cursor', description: 'Cursor for pagination', required: false })
  @Get('personal-user/search')
  async getPersonalUsersByNameEmailorPhone(@Query('search') search: string, @Query('limit') limit?: number, @Query('cursor') cursor?: string) {
    return this.userService.getPersonalUsersByNameEmailorPhone(search, limit, cursor);
  }

  @ApiOperation({ summary: 'Get institution by id' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Institution info fetched successfully' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, user not found, email or phone number not verified' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
  @ApiParam({ name: 'id', description: 'Institution ID' })
  @Get('institution/:id')
  async getInstitutionById(@Param('id') id: string) {
    return this.userService.getInstitutionById(id);
  }

  @ApiOperation({ summary: 'Search institutions by company name' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Institutions fetched successfully' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, user not found, email or phone number not verified' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
  @ApiQuery({ name: 'companyName', description: 'Company name to search', required: true })
  @ApiQuery({ name: 'limit', description: 'Number of results to return', required: false })
  @ApiQuery({ name: 'cursor', description: 'Cursor for pagination', required: false })
  @Get('institution/search')
  async getInstitutionsByCompanyName(@Query('companyName') companyName: string, @Query('limit') limit?: number, @Query('cursor') cursor?: string) {
    return this.userService.getInstitutionsByCompanyName(companyName, limit, cursor);
  }

  @ApiOperation({ summary: 'Get locations by institution id' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Locations fetched successfully' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, user not found, email or phone number not verified' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
  @ApiParam({ name: 'institutionId', description: 'Institution ID' })
  @ApiQuery({ name: 'limit', description: 'Number of results to return', required: false })
  @ApiQuery({ name: 'cursor', description: 'Cursor for pagination', required: false })
  @Get('institution/location/:institutionId')
  async getLocationsByInstitutionId(@Param('institutionId') institutionId: string, @Query('limit') limit?: number, @Query('cursor') cursor?: string) {
    return this.userService.getInstitutionLocations(institutionId, limit, cursor);
  }

  @ApiOperation({ summary: 'Update user info' })
  @ApiResponse({ status: HttpStatus.OK, description: 'User info updated successfully' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Email or phone number already exists' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, user not found, email or phone number not verified' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
  @Patch()
  @Roles(Role.user, Role.professional)
  async update(@GetUser() user: any, @Body() dto: UpdateUserDto) {
    return this.userService.updateUserInfo(user, dto);
  }

  @ApiOperation({ summary: 'Update professional info' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Update professional info successfully',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description:
      'Unauthorized, user not found, email or phone number not verified',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error.',
  })
  @Roles(Role.professional)
  @Patch('professional')
  async updateprofessional(
    @GetUser('id') userId: string,
    @Body() dto: UpdateProfessionalDto,
  ) {
    return this.userService.updateprofessionalInfo(userId, dto);
  }

  @ApiOperation({ summary: 'Update institution info' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Update institution info successfully',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description:
      'Unauthorized, user not found, email or phone number not verified',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error.',
  })
  @Roles(Role.institution)
  @Patch('institution')
  async updateInstitution(
    @GetUser() institution: any,
    @Body() dto: UpdateInstitutionDto,
  ) {
    return this.userService.updateInstitutionInfo(institution, dto);
  }

  @ApiOperation({ summary: 'Update location info for institution' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Update location info successfully',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description:
      'Unauthorized, user not found, email or phone number not verified',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error.',
  })
  @Roles(Role.institution)
  @Patch('location/:id')
  async updateLocation(
    @GetUser('id') institutionId: string,
    @Param('id') locationId: string,
    @Body() dto: UpdateLocationDto,
  ) {
    return this.userService.updateLocationInfo(institutionId, locationId, dto);
  }

  @ApiOperation({ summary: 'Change password' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Password changed successfully',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description:
      'Unauthorized, user not found, email or phone number not verified',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Old password incorrect',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error.',
  })
  @Patch('change-password')
  async changePassword(@GetUser() user: any, @Body() dto: changePasswordDto) {
    return this.userService.changePassword(user.id, user.role.type, dto);
  }

  @ApiOperation({ summary: 'Delete user' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description:
      'Unauthorized, user not found, email or phone number not verified',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error.',
  })
  @Delete()
  async deleteMe(@GetUser() user: any) {
    return this.userService.deleteUser(user.id, user.role.type);
  }
}
