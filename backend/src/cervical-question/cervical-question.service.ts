import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCervicalQuestionnaire, CreateCervicalQuestionDto, CervicalAnswerResponse, UpdateCervicalQuestionnaire, UpdateCervicalQuestionDto } from './dto';
import { retry } from 'rxjs';
import { connect } from 'http2';

@Injectable()
export class CervicalQuestionService {
    constructor(private prisma: PrismaService) { }

    async getCervicalQuestionnaire() {
        try {
            const cervicalQuestionaires = await this.prisma.cervicalQuestionnaire.findMany({
                include: {
                    mode: true,
                },
            });
            if (!cervicalQuestionaires || cervicalQuestionaires.length === 0) {
                return new NotFoundException('No cervical questionnaires found');
            }
            return cervicalQuestionaires
        } catch (error) {
            throw new InternalServerErrorException('Failed to fetch cervical questionnaires', error);
        }
    }

    async getCervicalQuestionnaireById(id: string) {
        try {
            const questionnaire = await this.prisma.cervicalQuestionnaire.findUnique({
                where: { id },
                include: {
                    CervicalQuestion: {
                        include: {
                            CervicalAnswerOption: true,
                        },
                    },
                },
            });
            if (!questionnaire) {
                return new NotFoundException(`Cervical questionnaire with id ${id} not found`);
            }
            return questionnaire;
        } catch (error) {
            throw new InternalServerErrorException('Failed to fetch cervical questionnaire by id', error.message);
        }
    }

    async getCervicalQuestionsByQuestionnaireCode(questionnaireCode: string) {
        try {
            const questions = await this.prisma.cervicalQuestion.findMany({
                where: { questionnaire: { code: questionnaireCode } },
                include: {
                    CervicalAnswerOption: true,
                },
            });
            if (!questions || questions.length === 0) {
                return new NotFoundException(`No cervical questions found for questionnaire code ${questionnaireCode}`);
            }
            return questions;
        } catch (error) {
            throw new InternalServerErrorException('Failed to fetch cervical questions by questionnaire code', error);
        }
    }

    async getCervicalQuestionsByMode(mode: string) {
        try {
            const questionnaire = await this.prisma.cervicalQuestionnaire.findFirst({
                where: { mode: { name: mode } },
                include: {
                    CervicalQuestion: {
                        include: {
                            CervicalAnswerOption: true,
                        },
                    },
                },
            });
            if (!questionnaire) {
                return new NotFoundException(`Cervical questionnaire for mode ${mode} not found`);
            }
            return questionnaire;
        } catch (error) {
            throw new InternalServerErrorException('Failed to fetch cervical questionnaire by mode', error);
        }
    }


    async createCervicalQuestionnaire(dto: CreateCervicalQuestionnaire) {
        try {
            const existingQuestionnaire = await this.prisma.cervicalQuestionnaire.findUnique({
                where: { code: dto.code },
            });
            if (existingQuestionnaire) {
                return new ConflictException(`Cervical questionnaire with code ${dto.code} already exists`);
            }
            const existingMode = await this.prisma.mode.findUnique({
                where: { name: dto.mode },
            });
            if (!existingMode) {
                return new NotFoundException(`Mode ${dto.mode} not found`);
            }
            // Check if the mode is already connected to a questionnaire
            const connectedQuestionnaire = await this.prisma.cervicalQuestionnaire.findFirst({
                where: { mode: { name: dto.mode } },
            });
            if (connectedQuestionnaire) {
                return new ConflictException(`Mode ${dto.mode} is already connected to a cervical questionnaire`);
            }
            // Create the cervical questionnaire
            return await this.prisma.cervicalQuestionnaire.create({
                data: {
                    title: dto.title,
                    code: dto.code,
                    mode: {
                        connect: { name: dto.mode },
                    }   
                },
                include: {
                    mode: true,
                }
            });
        } catch (error) {
            throw new InternalServerErrorException('Failed to create cervical questionnaire', error);
        }
    }

    async updateCervicalQuestionnaire(id: string, dto: UpdateCervicalQuestionnaire) {
        try {
            const existingQuestionnaire = await this.prisma.cervicalQuestionnaire.findUnique({
                where: { id },
            });
            if (!existingQuestionnaire) {
                return new NotFoundException(`Cervical questionnaire with id ${id} not found`);
            }
            const existingCode = await this.prisma.cervicalQuestionnaire.findUnique({
                where: { code: dto.code },
            });
            if (existingCode && existingCode.id !== id) {
                return new ConflictException(`Cervical questionnaire with code ${dto.code} already exists`);
            }
            const existingMode = await this.prisma.mode.findUnique({
                where: { name: dto.mode },
            });
            if (!existingMode) {
                return new NotFoundException(`Mode ${dto.mode} not found`);
            }
            // Check if the mode is already connected to a questionnaire
            const connectedQuestionnaire = await this.prisma.cervicalQuestionnaire.findFirst({
                where: { mode: { name: dto.mode } },
            });

            if (connectedQuestionnaire && connectedQuestionnaire.id !== id) {
                return new ConflictException(`Mode ${dto.mode} is already connected to a cervical questionnaire`);
            }
            // Update the cervical questionnaire
            return await this.prisma.cervicalQuestionnaire.update({
                where: { id },
                data: {
                    title: dto.title,
                    code: dto.code,
                    mode: {
                        connect: { name: dto.mode },
                    }
                },
                include: {
                    mode: true,
                }
            });
        } catch (error) {
            throw new InternalServerErrorException('Failed to update cervical questionnaire', error.message);
        }
    }

    async deleteCervicalQuestionnaire(id: string) {
        try {
            const existingQuestionnaire = await this.prisma.cervicalQuestionnaire.findUnique({
                where: { id },
            });
            if (!existingQuestionnaire) {
                return new NotFoundException(`Cervical questionnaire with id ${id} not found`);
            }
            // Delete the cervical questionnaire
            return await this.prisma.cervicalQuestionnaire.delete({
                where: { id },
            });
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete cervical questionnaire', error);
        }
    }

    async getCervicalQuestionsById(questionId: string) {
        try {
            const question = await this.prisma.cervicalQuestion.findUnique({
                where: { id: questionId },
                include: {
                    CervicalAnswerOption: true,
                },
            });
            if (!question) {
                return new NotFoundException(`Cervical question with id ${questionId} not found`);
            }
            return question;
        } catch (error) {
            throw new InternalServerErrorException('Failed to fetch cervical question by id', error);
        }
    }

    async createCervicalQuestion(questionnaireId: string, dto: CreateCervicalQuestionDto) {
        try {
            const existingQuestionnaire = await this.prisma.cervicalQuestionnaire.findUnique({
                where: { id: questionnaireId },
            });
            if (!existingQuestionnaire) {
                return new NotFoundException(`Cervical questionnaire with id ${questionnaireId} not found`);
            }
            const existingQuestion = await this.prisma.cervicalQuestion.findUnique({
                where: {
                    questionnaireId_code: {
                        questionnaireId: questionnaireId,
                        code: dto.code,
                    }
                },
            });
            if (existingQuestion) {
                return new ConflictException(`Cervical question with code ${dto.code} already exists`);
            }
            // Create the cervical question
            return await this.prisma.cervicalQuestion.create({
                data: {
                    questionnaireId: questionnaireId,
                    question: dto.question,
                    code: dto.code,
                    order: dto.order,
                    answerType: dto.answerType,
                    CervicalAnswerOption: {
                        create: dto.cervicalAnswerOptions?.map(option => ({
                            label: option.label,
                            order: option.order,
                            code: option.code,
                        })) || [],
                    },
                },
                include: {
                    CervicalAnswerOption: true,
                },
            });
        } catch (error) {
            if (
                error instanceof this.prisma.Prisma.PrismaClientKnownRequestError &&
                (error.code === 'P2000' || error.code === 'P2004')
            ) {
                // Dynamically get valid enum values for answerType from Prisma enum
                const validAnswerTypes = Object.values(this.prisma.Prisma.QuestionnaireAnswerType);
                throw new BadRequestException(
                    `Invalid enum value provided for answerType or another enum field. Valid values for answerType are: ${validAnswerTypes.join(', ')}.`
                );
            }
            throw new InternalServerErrorException('Failed to create cervical question', error);
        }
    }

    async updateCervicalQuestion(questionId: string, dto: UpdateCervicalQuestionDto) {
        try {
            const existingQuestion = await this.prisma.cervicalQuestion.findUnique({
                where: { id: questionId },
            });
            if (!existingQuestion) {
                return new NotFoundException(`Cervical question with id ${questionId} not found`);
            }

            const existingCode = await this.prisma.cervicalQuestion.findUnique({
                where: {
                    questionnaireId_code: {
                        questionnaireId: existingQuestion.questionnaireId,
                        code: dto.code,
                    }
                }
            });
            if (existingCode && existingCode.id !== questionId) {
                return new ConflictException(`Cervical question with code ${dto.code} already exists`);
            }

            return await this.prisma.cervicalQuestion.update({
                where: { id: questionId },
                data: {
                    question: dto.question,
                    code: dto.code,
                    order: dto.order,
                    answerType: dto.answerType,
                    CervicalAnswerOption: {
                        upsert: dto.cervicalAnswerOptions?.map(option => ({
                            where: option.id ? { id: option.id } : { id: '' }, // If id is provided, use it; otherwise, use a dummy id that won't match
                            update: {
                                label: option.label,
                                order: option.order,
                                code: option.code,
                            },
                            create: {
                                label: option.label,
                                order: option.order,
                                code: option.code,
                            },
                        })) || [],
                        // Optionally, you may want to delete options not present in dto.cervicalAnswerOptions
                        // deleteMany: { id: { notIn: dto.cervicalAnswerOptions?.filter(o => o.id).map(o => o.id) || [] } }
                    },
                },
                include: {
                    CervicalAnswerOption: true,
                }
            });
        } catch (error) {
            throw new InternalServerErrorException('Failed to update cervical question', error);
        }
    }

    async deleteCervicalQuestion(questionId: string) {
        try {
            const existingQuestion = await this.prisma.cervicalQuestion.findUnique({
                where: { id: questionId },
            });
            if (!existingQuestion) {
                return new NotFoundException(`Cervical question with id ${questionId} not found`);
            }
            // Delete the cervical question
            return await this.prisma.cervicalQuestion.delete({
                where: { id: questionId },
                include: {
                    CervicalAnswerOption: true,
                },  
            });
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete cervical question', error);
        }
    }

    async deleteCervicalAnswerOption(optionId: string) {
        try {
            const existingOption = await this.prisma.cervicalAnswerOption.findUnique({
                where: { id: optionId },
            });
            if (!existingOption) {
                return new NotFoundException(`Cervical answer option with id ${optionId} not found`);
            }
            return await this.prisma.cervicalAnswerOption.delete({
                where: { id: optionId },
            });
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete cervical answer option', error);
        }
    }

    async getCervicalAnswersByUserId(userId: string) {
        try {
            const answers = await this.prisma.cervicalAnswer.findMany({
                where: { userId },
                include: {
                    CervicalAnswerSelectedOption: true,
                    question: {
                        include: {
                            CervicalAnswerOption: true,
                        },
                    },
                },
            });
            if (!answers || answers.length === 0) {
                return new NotFoundException(`No cervical answers found for user id ${userId}`);
            }
            return answers;
        } catch (error) {
            throw new InternalServerErrorException('Failed to fetch cervical answers by user id', error);
        }
    }

    async submitCervicalAnswer(userId: string, answer: CervicalAnswerResponse) {
        try {
            const createdAnswers = [];
            const errors: string[] = [];

            for (const ans of answer.cervicalAnswers) {
                // Check if the question exists
                const existingQuestion = await this.prisma.cervicalQuestion.findUnique({
                    where: { id: ans.questionId },
                    include: { CervicalAnswerOption: true },
                });
                if (!existingQuestion) {
                    errors.push(`Cervical question with id ${ans.questionId} not found`);
                    continue;
                }
                if (
                    (existingQuestion.answerType === 'TEXT' && ans.valueText === undefined) ||
                    (existingQuestion.answerType === 'NUMBER' && ans.valueNumber === undefined) ||
                    (existingQuestion.answerType === 'BOOLEAN' && ans.valueBoolean === undefined) ||
                    (existingQuestion.answerType === 'DATE' && ans.valueDate === undefined) ||
                    (existingQuestion.answerType === 'SINGLE_CHOICE' && (!ans.CervicalAnswerSelectedOption || ans.CervicalAnswerSelectedOption.length !== 1)) ||
                    (existingQuestion.answerType === 'MULTI_CHOICE' && (!ans.CervicalAnswerSelectedOption || ans.CervicalAnswerSelectedOption.length === 0))
                ) {
                    errors.push(
                        `Answer type mismatch for question id ${ans.questionId}: expected ${existingQuestion.answerType}`
                    );
                    continue;
                }
                // If answer options are provided, check if they belong to the question
                if (ans.CervicalAnswerSelectedOption && ans.CervicalAnswerSelectedOption.length > 0) {
                    const validOptionIds = new Set(
                        existingQuestion.CervicalAnswerOption.map(opt => opt.id)
                    );
                    for (const option of ans.CervicalAnswerSelectedOption) {
                        if (!validOptionIds.has(option.answerOptionId)) {
                            errors.push(
                                `Answer option id ${option.answerOptionId} does not belong to question id ${ans.questionId}`
                            );
                        }
                    }
                }
            }

            if (errors.length > 0) {
                return new BadRequestException(errors.join('; '));
            }

            for (const ans of answer.cervicalAnswers) {
                const createdAnswer = await this.prisma.cervicalAnswer.upsert({
                    where: {
                        userId_questionId: {
                            userId: userId,
                            questionId: ans.questionId,
                        },
                    },
                    update: {
                        valueText: ans.valueText,
                        valueNumber: ans.valueNumber,
                        valueBoolean: ans.valueBoolean,
                        valueDate: ans.valueDate,
                        // Remove existing selected options and add new ones
                        CervicalAnswerSelectedOption: {
                            deleteMany: {},
                            create: ans.CervicalAnswerSelectedOption
                                ? ans.CervicalAnswerSelectedOption.map(option => ({
                                    answerOptionId: option.answerOptionId,
                                }))
                                : [],
                        },
                    },
                    create: {
                        userId: userId,
                        questionId: ans.questionId,
                        valueText: ans.valueText,
                        valueNumber: ans.valueNumber,
                        valueBoolean: ans.valueBoolean,
                        valueDate: ans.valueDate,
                        CervicalAnswerSelectedOption: ans.CervicalAnswerSelectedOption
                            ? {
                                create: ans.CervicalAnswerSelectedOption.map(option => ({
                                    answerOptionId: option.answerOptionId,
                                })),
                            }
                            : undefined,
                    },
                });

                createdAnswers.push(createdAnswer);
            }

            return {message: 'Cervical answers submitted successfully'};
        } catch (error) {
            throw new InternalServerErrorException('Failed to create cervical answer', error);
        }
    }
}
