import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { CervicalQuestionService } from './cervical-question.service';
import { CervicalAnswerResponse, CreateCervicalQuestionDto, CreateCervicalQuestionnaire, UpdateCervicalQuestionDto, UpdateCervicalQuestionnaire } from './dto';
import { GetUser, Modes, Roles } from 'src/auth/decorator';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { InternalRole, Role, Mode } from 'src/auth/enum';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Cervical Question')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Controller('cervical-question')
export class CervicalQuestionController {
    constructor(private readonly cervicalQuestionService: CervicalQuestionService) { }

    @ApiOperation({ summary: 'Get all cervical questionnaires (admin)' })
    @ApiResponse({ status: 200, description: 'Returns all cervical questionnaires' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    @Roles(InternalRole.admin)
    @Get('questionnaire')
    async getCervicalQuestionnaire() {
        return await this.cervicalQuestionService.getCervicalQuestionnaire();
    }

    @ApiOperation({ summary: 'Get cervical questions for adult mode users (Role:user,medical. Mode: adult)' })
    @ApiResponse({ status: 200, description: 'Returns cervical questions for the adult mode user' })
    @ApiResponse({ status: 404, description: 'Questionnaire not found' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    @Roles(Role.user, Role.professional)
    @Modes(Mode.ADULT)
    @Get('questionnaire/adult')
    async getCervicalQuestionsForAdult() {
        return await this.cervicalQuestionService.getCervicalQuestionsByMode(Mode.ADULT);
    }

    @ApiOperation({ summary: 'Get cervical questions for partner mode users (Role:user,medical. Mode: partner)' })
    @ApiResponse({ status: 200, description: 'Returns cervical questions for the partner mode user' })
    @ApiResponse({ status: 404, description: 'Questionnaire not found' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    @Roles(Role.user, Role.professional)
    @Modes(Mode.PARTNER)
    @Get('questionnaire/partner')
    async getCervicalQuestionsByForPartner() {
        return await this.cervicalQuestionService.getCervicalQuestionsByMode(Mode.PARTNER);
    }

    @ApiOperation({ summary: 'Get a cervical questionnaire by ID (admin)' })
    @ApiResponse({ status: 200, description: 'Returns the cervical questionnaire' })
    @ApiResponse({ status: 404, description: 'Questionnaire not found' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    @ApiParam({ name: 'id', description: 'ID of the cervical questionnaire', example: 'e209bc92-41d4-4f80-8467-80b64cb76576' })
    @Roles(InternalRole.admin)
    @Get('questionnaire/:id')
    async getCervicalQuestionnaireById(@Param('id') id: string) {
        return await this.cervicalQuestionService.getCervicalQuestionnaireById(id);
    }

    @ApiOperation({ summary: 'Create a cervical questionnaire (admin)' })
    @ApiResponse({ status: 201, description: 'Cervical questionnaire created' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    @Roles(InternalRole.admin)
    @Post('questionnaire')
    async createCervicalQuestionnaire(@Body() dto: CreateCervicalQuestionnaire) {
        return await this.cervicalQuestionService.createCervicalQuestionnaire(dto);
    }

    @ApiOperation({ summary: 'Update a cervical questionnaire (admin)' })
    @ApiResponse({ status: 200, description: 'Cervical questionnaire updated' })
    @ApiResponse({ status: 404, description: 'Questionnaire not found' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    @ApiParam({ name: 'id', description: 'ID of the cervical questionnaire', example: 'e209bc92-41d4-4f80-8467-80b64cb76576' })
    @Roles(InternalRole.admin)
    @Patch('questionnaire/:id')
    async updateCervicalQuestionnaire(@Param('id') id: string, @Body() dto: UpdateCervicalQuestionnaire) {
        return await this.cervicalQuestionService.updateCervicalQuestionnaire(id, dto);
    }

    @ApiOperation({ summary: 'Delete a cervical questionnaire (admin)' })
    @ApiResponse({ status: 200, description: 'Cervical questionnaire deleted' })
    @ApiResponse({ status: 404, description: 'Questionnaire not found' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    @ApiParam({ name: 'id', description: 'ID of the cervical questionnaire', example: 'e209bc92-41d4-4f80-8467-80b64cb76576' })
    @Roles(InternalRole.admin)
    @Delete('questionnaire/:id')
    async deleteCervicalQuestionnaire(@Param('id') id: string) {
        return await this.cervicalQuestionService.deleteCervicalQuestionnaire(id);
    }

    @ApiOperation({ summary: 'Get a cervical question by ID (admin)' })
    @ApiResponse({ status: 200, description: 'Returns the cervical question' })
    @ApiResponse({ status: 404, description: 'Question not found' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    @ApiParam({ name: 'id', description: 'ID of the cervical question' })
    @Roles(InternalRole.admin)
    @Get('question/:id')
    async getCervicalQuestionsById(@Param('id') questionId: string) {
        return await this.cervicalQuestionService.getCervicalQuestionsById(questionId);
    }

    @ApiOperation({ summary: 'Create a cervical question (admin)' })
    @ApiResponse({ status: 201, description: 'Cervical question created' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    @ApiParam({ name: 'questionnaireId', description: 'ID of the cervical questionnaire', example: 'e209bc92-41d4-4f80-8467-80b64cb76576' })
    @Roles(InternalRole.admin)
    @Post('question/:questionnaireId')
    async createCervicalQuestion(@Param('questionnaireId') questionnaireId: string, @Body() dto: CreateCervicalQuestionDto) {
        return await this.cervicalQuestionService.createCervicalQuestion(questionnaireId, dto);
    }

    @ApiOperation({ summary: 'Update a cervical question (admin)' })
    @ApiResponse({ status: 200, description: 'Cervical question updated' })
    @ApiResponse({ status: 404, description: 'Question not found' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    @ApiParam({ name: 'id', description: 'ID of the cervical question', example: 'e209bc92-41d4-4f80-8467-80b64cb76576' })
    @Roles(InternalRole.admin)
    @Patch('question/:id')
    async updateCervicalQuestion(@Param('id') questionId: string, @Body() dto: UpdateCervicalQuestionDto) {
        return await this.cervicalQuestionService.updateCervicalQuestion(questionId, dto);
    }

    @ApiOperation({ summary: 'Delete a cervical question (admin)' })
    @ApiResponse({ status: 200, description: 'Cervical question deleted' })
    @ApiResponse({ status: 404, description: 'Question not found' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    @ApiParam({ name: 'id', description: 'ID of the cervical question', example: 'e209bc92-41d4-4f80-8467-80b64cb76576' })
    @Roles(InternalRole.admin)
    @Delete('question/:id')
    async deleteCervicalQuestion(@Param('id') questionId: string) {
        return await this.cervicalQuestionService.deleteCervicalQuestion(questionId);
    }

    @ApiOperation({ summary: 'Delete a cervical answer option (admin)' })
    @ApiResponse({ status: 200, description: 'Cervical answer option deleted' })
    @ApiResponse({ status: 404, description: 'Answer option not found' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    @ApiParam({ name: 'id', description: 'ID of the cervical answer option', example: 'e209bc92-41d4-4f80-8467-80b64cb76576' })
    @Roles(InternalRole.admin)
    @Delete('answer/:id')
    async deleteCervicalAnswer(@Param('id') answerId: string) {
        return await this.cervicalQuestionService.deleteCervicalAnswerOption(answerId);
    }

    @ApiOperation({ summary: 'Get cervical answers for a user (Role: admin, medical)' })
    @ApiResponse({ status: 200, description: 'Returns cervical answers for the user' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    @Roles(Role.user, Role.professional)
    @Get('answer')
    async getCervicalAnswers(@GetUser('id') userId: string) {
        return await this.cervicalQuestionService.getCervicalAnswersByUserId(userId);
    }

    @ApiOperation({ summary: 'Create cervical answers for a user (Role: admin, medical)' })
    @ApiResponse({ status: 201, description: 'Cervical answers created' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    @Roles(Role.user, Role.professional)
    @Post('answer')
    async createCervicalAnswer(@GetUser('id') userId: string, @Body() dto: CervicalAnswerResponse) {
        return await this.cervicalQuestionService.submitCervicalAnswer(userId, dto);
    }
}
