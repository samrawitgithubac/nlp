import {
    Controller,
    Post,
    Get,
    Patch,
    Delete,
    Param,
    Body,
    UseGuards,
    UseInterceptors,
    UploadedFile,
    InternalServerErrorException,
    NotFoundException,
    BadRequestException,
    Query,
    ParseIntPipe,
    DefaultValuePipe,
} from '@nestjs/common';
import * as Multer from 'multer';
import { EducationalContentService } from './educational-content.service';
import {
    CreateEducationalContentDto,
    UpdateEducationalContentDto,
    EduMainCatagoryDto,
    EduSubCategoryDto,
    EduSubTopicDto,
    ParagraphDto,
} from './dto/eduational-content.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody, ApiBearerAuth, ApiConsumes, ApiQuery } from '@nestjs/swagger';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { Roles } from 'src/auth/decorator';
import { InternalRole } from 'src/auth/enum';
import { FileInterceptor } from '@nestjs/platform-express';
//import { File as MulterFile } from 'multer';


@ApiTags('Educational Content')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Controller('educational-content')
export class EducationalContentController {
    constructor(private readonly service: EducationalContentService) { }

    // MAIN CATEGORY
    @ApiOperation({ summary: 'Get all main categories' })
    @ApiResponse({
        status: 200,
        description: 'Returns all main categories with their subcategories',
    })
    @ApiResponse({
        status: 404,
        description: 'No main categories found',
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
    @ApiQuery({ name: 'limit', required: false, description: 'Number of main categories to return' })
    @ApiQuery({ name: 'cursor', required: false, description: 'Cursor for pagination' })
    @Get('main-categories')
    async getAllMainCategories(@Query('limit', new DefaultValuePipe(15), ParseIntPipe) limit?: number, @Query('cursor', ParseIntPipe) cursor?: string) {
        return await this.service.getAllEduMainCategories(limit, cursor);
    }

    @ApiOperation({ summary: 'Get a main category by ID' })
    @ApiResponse({
        status: 200,
        description: 'Returns the main category with its subcategories',
    })
    @ApiResponse({
        status: 404,
        description: 'Main category not found',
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
    @ApiParam({ name: 'id', description: 'ID of the main category' })
    @Get('main-categories/:id')
    async getMainCategoryById(@Param('id') id: string) {
        return await this.service.getEduMainCategoryById(id);
    }

    @ApiOperation({ summary: 'Get a main category by name' })
    @ApiResponse({
        status: 200,
        description: 'Returns the main category with its subcategories',
    })
    @ApiResponse({
        status: 404,
        description: 'Main category not found',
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
    @ApiQuery({ name: 'name', description: 'Name of the main category' })
    @Get('main-categories/search')
    async getMainCategoryByName(@Query('name') name: string, @Query('limit', new DefaultValuePipe(15), ParseIntPipe) limit?: number, @Query('cursor') cursor?: string) {
        return await this.service.getEduMainCategoryByName(name);
    }

    @ApiOperation({ summary: 'Create a main category with subcategories' })
    @ApiResponse({
        status: 201,
        description: 'Main category created successfully',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Post('main-categories')
    async createMainCategory(@Body() dto: EduMainCatagoryDto) {
        return await this.service.createEduMainCategory(dto);
    }

    @ApiOperation({ summary: 'Update a main category' })
    @ApiResponse({
        status: 200,
        description: 'Main category updated successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Main category not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @ApiParam({ name: 'id', description: 'ID of the main category' })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Patch('main-categories/:id')
    async updateMainCategory(
        @Param('id') id: string,
        @Body() dto: EduMainCatagoryDto,
    ) {
        return await this.service.updateEduMainCategory(id, dto);
    }

    @ApiOperation({ summary: 'Delete a main category' })
    @ApiResponse({
        status: 200,
        description: 'Main category deleted successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Main category not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @ApiParam({ name: 'id', description: 'ID of the main category' })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Delete('main-categories/:id')
    async deleteMainCategory(@Param('id') id: string) {
        return await this.service.deleteEduMainCategory(id);
    }

    // SUBCATEGORY

    @ApiOperation({ summary: 'Get all subcategories under a main category' })
    @ApiResponse({
        status: 200,
        description: 'Returns all subcategories under the specified main category',
    })
    @ApiResponse({
        status: 404,
        description: 'Sub catagories not found',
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
    @ApiParam({ name: 'mainCategoryId', description: 'ID of the main category' })
    @ApiQuery({ name: 'limit', required: false, description: 'Number of sub categories to return' })
    @ApiQuery({ name: 'cursor', required: false, description: 'Cursor for pagination' })
    @Get('sub-categories/main-category/:mainCategoryId')
    async getSubCategoriesByMainCategoryId(@Param('mainCategoryId') mainCategoryId: string, @Query('limit', new DefaultValuePipe(15), ParseIntPipe) limit?: number, @Query('cursor') cursor?: string) {
        return await this.service.getEduSubCatagoriesByMainCatagoryId(mainCategoryId, limit, cursor);
    }

    @ApiOperation({ summary: 'Search subcategories by name' })
    @ApiResponse({
        status: 200,
        description: 'Returns subcategories matching the name',
    })
    @ApiResponse({
        status: 404,
        description: 'No subcategories found matching the name',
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
    @ApiQuery({ name: 'name', description: 'Name of the subcategory to search for' })   
    @ApiQuery({ name: 'limit', required: false, description: 'Number of sub categories to return' })
    @ApiQuery({ name: 'cursor', required: false, description: 'Cursor for pagination' })
    @Get('sub-categories/search')
    async getSubCategoriesByName(@Query('name') name: string, @Query('limit', new DefaultValuePipe(15),ParseIntPipe) limit?: number, @Query('cursor') cursor?: string) {
        return await this.service.getAllEduSubCatagoriesByName(name, limit, cursor);
    }


    @ApiOperation({ summary: 'Get subcategorie by ID' })
    @ApiResponse({
        status: 200,
        description: 'Returns the subcategory',
    })
    @ApiResponse({
        status: 404,
        description: 'Subcategory not found',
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
    @ApiParam({ name: 'id', description: 'ID of the subcategory' })
    @Get('sub-categories/:id')
    async getSubCategoryById(@Param('id') id: string) {
        return await this.service.getEduSubCategoryById(id);
    }

    @ApiOperation({ summary: 'Create a subcategory under a main category' })
    @ApiResponse({
        status: 201,
        description: 'Subcategory created successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Main category not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @ApiParam({ name: 'mainCategoryName', example: 'Main Category 1', description: 'Name of the main category' })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Post('sub-categories/:mainCategoryName')
    async createSubCategory(
        @Param('mainCategoryName') mainCategoryName: string,
        @Body() dto: EduSubCategoryDto,
    ) {
        return await this.service.createEduSubCategory(mainCategoryName, dto);
    }

    @ApiOperation({ summary: 'Update a subcategory by ID' })
    @ApiResponse({
        status: 200,
        description: 'Subcategory updated successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Subcategory not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @ApiParam({ name: 'id', description: 'ID of the subcategory' })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Patch('sub-categories/:id')
    async updateSubCategory(
        @Param('id') id: string,
        @Body() dto: EduSubCategoryDto,
    ) {
        return await this.service.updateEduSubCategory(id, dto.name);
    }

    @ApiOperation({ summary: 'Delete a subcategory by ID' })
    @ApiResponse({
        status: 200,
        description: 'Subcategory deleted successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Subcategory not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Delete('sub-categories/:id')
    async deleteSubCategory(@Param('id') id: string) {
        return await this.service.deleteEduSubCategory(id);
    }

    // EDUCATIONAL CONTENT
    @ApiOperation({ summary: 'Get all educational content' })
    @ApiResponse({
        status: 200,
        description: 'Returns all educational content',
    })
    @ApiResponse({
        status: 404,
        description: 'No educational content found',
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
    @ApiQuery({ name: 'limit', required: false, description: 'Number of educational content to return' })
    @ApiQuery({ name: 'cursor', required: false, description: 'Cursor for pagination' })
    @Get()
    async getAllEduContent(@Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number, @Query('cursor') cursor?: string) {
        return await this.service.getAllEducationalContent(limit, cursor);
    }

    @ApiOperation({ summary: 'Get educational content by ID' })
    @ApiResponse({
        status: 200,
        description: 'Returns educational content by ID',
    })
    @ApiResponse({
        status: 404,
        description: 'Educational content not found',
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
    @ApiParam({ name: 'id', description: 'ID of the educational content' })
    @ApiQuery({ name: 'limit', required: false, description: 'Number of sub topics to return' })
    @ApiQuery({ name: 'paragraghcursor', required: false, description: 'Cursor for pagination of paragraphs' })
    @ApiQuery({ name: 'subTopicCursor', required: false, description: 'Cursor for pagination of sub topics' })
    @Get(':id')
    async getEduContentById(@Param('id') id: string, @Query('limit', new DefaultValuePipe(5), ParseIntPipe) limit?: number, @Query('paragraghcursor') paragrapCursor?: string, @Query('subTopicCursor') subTopicCursor?: string) {
        return await this.service.getEducationalContentById(id, limit, paragrapCursor, subTopicCursor);
    }

    @ApiOperation({ summary: 'Search educational content by title' })
    @ApiResponse({
        status: 200,
        description: 'Returns educational content by title',
    })
    @ApiResponse({
        status: 404,
        description: 'Educational content not found for the title',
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
    @ApiQuery({ name: 'title', description: 'Title of the educational content' })
    @ApiQuery({ name: 'limit', required: false, description: 'Number of educational content to return' })
    @ApiQuery({ name: 'cursor', required: false, description: 'Cursor for pagination' })
    @Get('educationalContent/search')
    async getEduContentByTitle(@Query('title') title: string, @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number, @Query('cursor') cursor?: string) {
        return await this.service.getEducationalContentByTitle(title, limit, cursor);
    }

    @ApiOperation({ summary: 'Get content by subcategory name' })
    @ApiResponse({
        status: 200,
        description: 'Returns educational content by subcategory',
    })
    @ApiResponse({
        status: 404,
        description: 'Educational content not found for the subcategory',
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
    @ApiParam({ name: 'subCategory', description: 'Name of the subcategory' })
    @ApiQuery({ name: 'limit', required: false, description: 'Number of educational content to return' })
    @ApiQuery({ name: 'cursor', required: false, description: 'Cursor for pagination' })
    @Get('educationalContent/subcategory/:subCategory')
    async getEduContentBySubCategory(@Param('subCategory') subCategory: string, @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number, @Query('cursor') cursor?: string) {
        return await this.service.getEducationalContentBySubCategory(subCategory, limit, cursor);
    }

    @ApiOperation({ summary: 'Get content by main category name' })
    @ApiResponse({
        status: 200,
        description: 'Returns educational content by main category',
    })
    @ApiResponse({
        status: 404,
        description: 'Educational content not found for the main category',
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
    @ApiParam({ name: 'mainCategory', description: 'Name of the main category' })
    @ApiQuery({ name: 'limit', required: false, description: 'Number of educational content to return' })
    @ApiQuery({ name: 'cursor', required: false, description: 'Cursor for pagination' })
    @Get('educationalContent/maincategory/:mainCategory')
    async getEduContentByMainCategory(@Param('mainCategory') mainCategory: string, @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number, @Query('cursor') cursor?: string) {
        return await this.service.getEducationalContentByMainCategory(mainCategory, limit, cursor);
    }

    @ApiOperation({ summary: 'Create educational content' })
    @ApiResponse({
        status: 201,
        description: 'Educational content created successfully',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Post()
    async createEduContent(@Body() dto: CreateEducationalContentDto) {
        return await this.service.createEducationalContent(dto);
    }

    @ApiOperation({ summary: 'Update educational content' })
    @ApiResponse({
        status: 200,
        description: 'Educational content updated successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Educational content not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @ApiParam({ name: 'id', description: 'ID of the educational content' })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Patch(':id')
    async updateContent(
        @Param('id') id: string,
        @Body() dto: UpdateEducationalContentDto,
    ) {
        return await this.service.updateEducationalContent(id, dto);
    }

    @ApiOperation({ summary: 'Delete educational content by ID' })
    @ApiResponse({
        status: 200,
        description: 'Educational content deleted successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Educational content not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @ApiParam({ name: 'id', description: 'ID of the educational content' })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Delete(':id')
    async deleteEduContent(@Param('id') id: string) {
        return await this.service.deleteEducationalContent(id);
    }

    // SUB TOPICS

    @ApiOperation({ summary: 'Get all sub topics under an educational content' })
    @ApiResponse({
        status: 200,
        description: 'Returns all sub topics under the specified educational content',
    })
    @ApiResponse({
        status: 404,
        description: 'Sub topics not found',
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
    @ApiParam({ name: 'educationalContentId', description: 'ID of the educational content' })
    @ApiQuery({ name: 'limit', required: false, description: 'Number of sub topics to return' })
    @ApiQuery({ name: 'cursor', required: false, description: 'Cursor for pagination' })
    @Get('sub-topics/educational-content/:educationalContentId')
    async getSubTopicsByEduContentId(@Param('educationalContentId') educationalContentId: string, @Query('limit', new DefaultValuePipe(5), ParseIntPipe) limit?: number, @Query('cursor') cursor?: string) {
        return await this.service.getEduSubTopicsByEduContentId(educationalContentId, limit, cursor);
    }

    @ApiOperation({ summary: 'Get all sub topics under a parent sub topic' })
    @ApiResponse({
        status: 200,
        description: 'Returns all sub topics under the specified parent sub topic',
    })
    @ApiResponse({
        status: 404,
        description: 'Sub topics not found',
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
    @ApiParam({ name: 'parentId', description: 'ID of the parent sub topic' })
    @ApiQuery({ name: 'limit', required: false, description: 'Number of sub topics to return' })
    @ApiQuery({ name: 'cursor', required: false, description: 'Cursor for pagination' })
    @Get('sub-topics/parent/:parentId')
    async getSubTopicsByParentId(@Param('parentId') parentId: string, @Query('limit', new DefaultValuePipe(5), ParseIntPipe) limit?: number, @Query('cursor') cursor?: string) {
        return await this.service.getEduSubTopicsByParentId(parentId, limit, cursor);
    }

    @ApiOperation({ summary: 'Create a sub topic under content' })
    @ApiResponse({
        status: 201,
        description: 'Sub topic created successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Educational content not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Post('sub-topics/educational-content/:educationalContentId')
    async createSubTopic(
        @Param('educationalContentId') contentId: string,
        @Body() dto: EduSubTopicDto,
    ) {
        return await this.service.createEduSubTopic(contentId, dto);
    }

    @ApiOperation({ summary: 'Create a child sub topic under a parent sub topic' })
    @ApiResponse({
        status: 201,
        description: 'Child sub topic created successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Parent sub topic not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @ApiParam({ name: 'parentSubTopicId', description: 'ID of the parent sub topic' })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Post('sub-topics/sub-topic/:parentSubTopicId')
    async createChildSubTopic( @Param('parentSubTopicId') parentSubTopicId: string, @Body() dto: EduSubTopicDto) {
        return await this.service.createChildEduSubTopic(parentSubTopicId, dto);
    }

    @ApiOperation({ summary: 'Update a sub topic by ID' })
    @ApiResponse({
        status: 200,
        description: 'Sub topic updated successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Sub topic not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @ApiParam({ name: 'id', description: 'ID of the sub topic' })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Patch('sub-topics/:id')
    async updateSubTopic(@Param('id') id: string, @Body() dto: EduSubTopicDto) {
        return await this.service.updateEduSubTopic(id, dto);
    }

    @ApiOperation({ summary: 'Delete a sub topic by ID' })
    @ApiResponse({
        status: 200,
        description: 'Sub topic deleted successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Sub topic not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @ApiParam({ name: 'id', description: 'ID of the sub topic' })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Delete('sub-topics/:id')
    async deleteSubTopic(@Param('id') id: string) {
        return await this.service.deleteEduSubTopic(id);
    }

    // PARAGRAPHS

    @ApiOperation({ summary: 'Get all paragraphs under an educational content' })
    @ApiResponse({
        status: 200,
        description: 'Returns all paragraphs under the specified educational content',
    })
    @ApiResponse({
        status: 404,
        description: 'Paragraphs not found',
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
    @ApiParam({ name: 'educationaContentId', description: 'ID of the educational content' })
    @ApiQuery({ name: 'limit', required: false, description: 'Number of paragraphs to return' })
    @ApiQuery({ name: 'cursor', required: false, description: 'Cursor for pagination' })
    @Get('paragraphs/educational-content/:educationaContentId')
    async getParagraphsByEduContentId(@Param('educationaContentId') educationaContentId: string, @Query('limit', new DefaultValuePipe(5), ParseIntPipe) limit?: number, @Query('cursor') cursor?: string) {
        return await this.service.getParagraphsByEduContentId(educationaContentId, limit, cursor);
    }

    @ApiOperation({ summary: 'Get all paragraphs under a sub topic' })
    @ApiResponse({
        status: 200,
        description: 'Returns all paragraphs under the specified sub topic',
    })
    @ApiResponse({
        status: 404,
        description: 'Paragraphs not found',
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
    @ApiParam({ name: 'subTopicId', description: 'ID of the sub topic' })
    @ApiQuery({ name: 'limit', required: false, description: 'Number of paragraphs to return' })
    @ApiQuery({ name: 'cursor', required: false, description: 'Cursor for pagination' })
    @Get('paragraphs/sub-topic/:subTopicId')
    async getParagraphsBySubTopicId(@Param('subTopicId') subTopicId: string, @Query('limit', new DefaultValuePipe(5), ParseIntPipe) limit?: number, @Query('cursor') cursor?: string) {
        return await this.service.getParagraphsBySubTopicId(subTopicId, limit, cursor);
    }

    @ApiOperation({ summary: 'Create a paragraph for educational content main topic' })
    @ApiResponse({
        status: 201,
        description: 'Paragraph created for educational content main topic successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Educational content not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Post('paragraph/educational-content/:educationalContentId')
    async createParagraph(
        @Param('educationalContentId') id: string,
        @Body() dto: ParagraphDto,
    ) {
        return await this.service.createEduContentParagraph(id, dto);
    }

    @ApiOperation({ summary: 'Create a paragraph for sub topic' })
    @ApiResponse({
        status: 201,
        description: 'Paragraph created for sub topic successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Sub topic not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @ApiParam({ name: 'eduSubTopicId', description: 'ID of the sub topic' })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Post('paragraphs/sub-topic/:eduSubTopicId')
    async createSubTopicParagraph(
        @Param('eduSubTopicId') id: string, @Body() dto: ParagraphDto,
    ) {
        return await this.service.createEduSubTopicParagraph(id, dto);
    }

    @ApiOperation({ summary: 'Update a paragraph' })
    @ApiResponse({
        status: 200,
        description: 'Paragraph updated successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Paragraph not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @ApiParam({ name: 'id', description: 'ID of the paragraph' })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Patch('paragraphs/:id')
    async updateParagraph(@Param('id') id: string, @Body() dto: ParagraphDto) {
        return await this.service.updateParagraph(id, dto);
    }

    @ApiOperation({ summary: 'Delete a paragraph' })
    @ApiResponse({
        status: 200,
        description: 'Paragraph deleted successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Paragraph not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request',
    })
    @ApiResponse({
        status: 500,
        description: 'Internal server error',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized',
    })
    @ApiParam({ name: 'id', description: 'ID of the paragraph' })
    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Delete('paragraphs/:id')
    async deleteParagraph(@Param('id') id: string) {
        return await this.service.deleteParagraph(id);
    }

    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Post('images/topic/:topicId')
    @UseInterceptors(FileInterceptor('file', {
        fileFilter: (req, file, callback) => {
            if (!file.mimetype.startsWith('image/')) {
                return callback(new BadRequestException('Only image files are allowed!'), false);
            }
            callback(null, true);
        },
    }
    ))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    })
    async uploadImageForEducationalContent(@Param('topicId') topicId: string, @UploadedFile() file: Multer.File) {
        try {
            return this.service.uploadImageForEducationalContent(topicId, file);
        } catch (error) {
            if (error instanceof Error) {
                throw error;
            }
            throw new InternalServerErrorException('An unexpected error occurred while uploading the image.' + error);
        }
    }

    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Post('images/subtopic/:subTopicId')
    @UseInterceptors(FileInterceptor('file', {
        fileFilter: (req, file, callback) => {
            if (!file.mimetype.startsWith('image/')) {
                return callback(new BadRequestException('Only image files are allowed!'), false);
            }
            callback(null, true);
        },
    }
    ))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    })
    async uploadImageForEduSubTopic(@Param('subtopicId') subTopicId: string, @UploadedFile() file: Multer.File) {
        try {
            return this.service.uploadImageForEduSubTopic(subTopicId, file);
        } catch (error) {
            if (error instanceof Error) {
                throw error;
            }
            throw new InternalServerErrorException('An unexpected error occurred while uploading the image.' + error);
        }
    }

    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Post('images/paragraph/:pragraphId')
    @UseInterceptors(FileInterceptor('file', {
        fileFilter: (req, file, callback) => {
            if (!file.mimetype.startsWith('image/')) {
                return callback(new BadRequestException('Only image files are allowed!'), false);
            }
            callback(null, true);
        },
    }
    ))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary', // tells Swagger this is a file
                },
            },
        },
    })
    async uploadImageForEduParagraph(@Param('paragraphId') paragraphId: string, @UploadedFile() file: Multer.File) {
        try {
            return this.service.uploadImageForEduParagraph(paragraphId, file);
        } catch (error) {
            if (error instanceof Error) {
                throw error;
            }
            throw new InternalServerErrorException('An unexpected error occurred while uploading the image.' + error);
        }
    }

    @Get('images/:imageId')
    async getImageById(@Param('imageId') imageId: string) {
        try {
            return this.service.getImageById(imageId);
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('An unexpected error occurred while retrieving the image.' + error);
        }
    }

    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Patch('images/:imageId')
    @UseInterceptors(FileInterceptor('file', {
        fileFilter: (req, file, callback) => {
            if (!file.mimetype.startsWith('image/')) {
                return callback(new BadRequestException('Only image files are allowed!'), false);
            }
            callback(null, true);
        },
    }
    ))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary', // tells Swagger this is a file
                },
            },
        },
    })
    async updateImageById(@Param('imageId') imageId: string, @UploadedFile() file: Multer.File) {
        try {
            return this.service.updateImageById(imageId, file);
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('An unexpected error occurred while updating the image.' + error);
        }
    }

    @Roles(InternalRole.admin, InternalRole.medicalTeam)
    @Delete('images/:imageId')
    async deleteImageById(@Param('imageId') imageId: string) {
        try {
            return this.service.deleteImageById(imageId);
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('An unexpected error occurred while deleting the image.' + error);
        }
    }
}