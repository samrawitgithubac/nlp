import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateOnboardingAnswerOptionDto,
  CreateOnboardingQuestionDto,
  OnboardingAnswerResponse,
  UpdateOnboardingAnswerOptionDto,
  UpdateOnboardingQuestionDto,
} from './dto';
import {
  OnboardingQuestionResponseDto,
  UserOnboardingAnswerResponseDto,
  UserOnboardingProgressResponseDto
} from './dto/onboarding.response.dto';

@Injectable()
export class OnboardingService {
  constructor(private prisma: PrismaService) { }

  async getOnboardingQuestions(limit: number = 5, cursor?: string) {
    const questions = await this.prisma.onboardingQuestion.findMany({
      take: limit + 1, // fetch one extra item to check if there's a next page
      // skip: cursor ? 1 : 0,
      cursor: cursor ? { id: cursor } : undefined,
      include: {
        answerOptions: true,
        ageGroup: true,
        userMode: true,
        maritalStatus: true,
        sex: true
      },
      orderBy: { createdAt: 'asc' }
    });

    if (questions.length === 0) {
      throw new NotFoundException('No onboarding questions found');
    }

    // determine if there is a next page
    let nextCursor: string | null = null;
    if (questions.length > limit) {
      const nextItem = questions.pop(); // remove the extra one
      nextCursor = nextItem?.id || null;
    }

    return {
      data: questions,
      meta: {
        nextCursor,
        hasMore: nextCursor !== null,
        limit,
      }
    };
  }

  async createOnboardingQuestion(dto: CreateOnboardingQuestionDto) {

    const nofError = [];
    const language = await this.prisma.languageOption.findUnique({
      where: { name: dto.language }
    })

    if (!language) {
      nofError.push(`Language not found: ${dto.language}`);
    }


    if (dto.userMode) {
      for (const mode of dto.userMode) {
        const userMode = await this.prisma.mode.findUnique({
          where: { name: mode }
        });
        if (!userMode) {
          nofError.push(`User mode not found: ${mode}`);
        }
      }
    }

    if (dto.ageGroup) {
      for (const ageGroup of dto.ageGroup) {
        const ageGroupOption = await this.prisma.ageGroup.findUnique({
          where: { name: ageGroup }
        });
        if (!ageGroupOption) {
          nofError.push(`Age group not found: ${ageGroup}`);
        }
      }
    }

    if (dto.maritalStatus) {
      for (const status of dto.maritalStatus) {
        const maritalStatusOption = await this.prisma.maritalStatus.findUnique({
          where: { type: status }
        });
        if (!maritalStatusOption) {
          nofError.push(`Marital status not found: ${status}`);
        }
      }
    }

    if (dto.sex) {
      for (const sex of dto.sex) {
        const sexOption = await this.prisma.sex.findUnique({
          where: { type: sex }
        });
        if (!sexOption) {
          nofError.push(`Sex not found: ${sex}`);
        }
      }
    }

    if (nofError.length > 0) {
      throw new BadRequestException(nofError.join(';/n'));
    }

    const existingQuestion = await this.prisma.onboardingQuestion.findUnique({
      where: { code: dto.code }
    });

    if (existingQuestion) {
      throw new ConflictException(`Onboarding question with code ${dto.code} already exists`);
    }

    const question = await this.prisma.onboardingQuestion.create({
      data: {
        ...dto,
        language: { connect: { id: language.id } },
        userMode: {
          connect: dto.userMode?.map(mode => ({ name: mode })) || []
        },
        ageGroup: {
          connect: dto.ageGroup?.map(ageGroup => ({ name: ageGroup })) || []
        },
        maritalStatus: {
          connect: dto.maritalStatus?.map(status => ({ type: status })) || []
        },
        sex: {
          connect: dto.sex?.map(sex => ({ type: sex })) || []
        },
        answerOptions: {
          create: dto.answerOptions?.map(option => ({
            text: option.text,
            code: option.code
          })) || []
        }
      },
      include: {
        answerOptions: true
      }
    });

    return question;
  }

  async getOnboardingQuestionById(id: string) {
    const question = await this.prisma.onboardingQuestion.findUnique({
      where: { id },
      include: {
        answerOptions: true,
        ageGroup: true,
        userMode: true,
        maritalStatus: true,
        sex: true
      }
    });

    if (!question) {
      throw new NotFoundException('Onboarding question not found');
    }

    return question;
  }

  async updateOnboardingQuestion(
    id: string,
    dto: UpdateOnboardingQuestionDto
  ) {
    const existingQuestion = await this.prisma.onboardingQuestion.findUnique({
      where: { id }
    });

    if (!existingQuestion) {
      throw new NotFoundException('Onboarding question not found');
    }

    const nofError = [];
    const language = await this.prisma.languageOption.findUnique({
      where: { name: dto.language }
    })

    if (!language) {
      nofError.push(`Language not found: ${dto.language}`);
    }


    if (dto.userMode) {
      for (const mode of dto.userMode) {
        const userMode = await this.prisma.mode.findUnique({
          where: { name: mode }
        });
        if (!userMode) {
          nofError.push(`User mode not found: ${mode}`);
        }
      }
    }

    if (dto.ageGroup) {
      for (const ageGroup of dto.ageGroup) {
        const ageGroupOption = await this.prisma.ageGroup.findUnique({
          where: { name: ageGroup }
        });
        if (!ageGroupOption) {
          nofError.push(`Age group not found: ${ageGroup}`);
        }
      }
    }

    if (dto.maritalStatus) {
      for (const status of dto.maritalStatus) {
        const maritalStatusOption = await this.prisma.maritalStatus.findUnique({
          where: { type: status }
        });
        if (!maritalStatusOption) {
          nofError.push(`Marital status not found: ${status}`);
        }
      }
    }

    if (dto.sex) {
      for (const sex of dto.sex) {
        const sexOption = await this.prisma.sex.findUnique({
          where: { type: sex }
        });
        if (!sexOption) {
          nofError.push(`Sex not found: ${sex}`);
        }
      }
    }

    if (nofError.length > 0) {
      throw new BadRequestException(nofError.join(';/n'));
    }

    const existingCodeOptionError = []
    const existingCodeQuestion = await this.prisma.onboardingQuestion.findUnique({
      where: { code: dto.code },
    });
    if (existingCodeQuestion && existingCodeQuestion.id !== id) {
      existingCodeOptionError.push(`Onboarding question with code ${dto.code} already exists.`);
    }
    await Promise.all(dto.answerOptions?.map(async option => {
      const existingOption = await this.prisma.onboardingAnswerOption.findUnique({
        where: {
          questionId_code: {
            code: option.code,
            questionId: id
          }
        }
      });
      if (existingOption && existingOption.id !== option.id) {
        existingCodeOptionError.push(`Answer option with code ${option.code} already exists`);
      }
    }));

    console.log(existingCodeOptionError);
    if (existingCodeOptionError.length > 0) {
      throw new ConflictException(existingCodeOptionError.join('; '));
    }

    const question = await this.prisma.onboardingQuestion.update({
      where: { id },
      data: {
        ...dto,
        language: { connect: { id: language.id } },
        userMode: {
          connect: dto.userMode?.map(mode => ({ name: mode })) || []
        },
        ageGroup: {
          connect: dto.ageGroup?.map(ageGroup => ({ name: ageGroup })) || []
        },
        maritalStatus: {
          connect: dto.maritalStatus?.map(status => ({ type: status })) || []
        },
        sex: {
          connect: dto.sex?.map(sex => ({ type: sex })) || []
        },
        answerOptions: dto.answerOptions ? {
          upsert: dto.answerOptions.map(option => ({
            where: { id: option.id || '' },
            update: { text: option.text, code: option.code },
            create: { text: option.text, code: option.code }
          }))
        } : undefined
      },
      include: { answerOptions: true }
    });

    return question;
  }

  async deleteOnboardingQuestion(id: string) {
    const question = await this.prisma.onboardingQuestion.findUnique({
      where: { id }
    });

    if (!question) {
      throw new NotFoundException('Onboarding question not found');
    }

    // const userAnswersCount = await this.prisma.userOnboardingAnswer.count({
    //   where: { questionId: id }
    // });

    // if (userAnswersCount > 0) {
    //   throw new BadRequestException('Cannot delete question that has user answers');
    // }

    await this.prisma.onboardingQuestion.delete({ where: { id } });
    return 'Question deleted successfully';
  }

  async getOnboardingAnswerOptionById(id: string) {
    const option = await this.prisma.onboardingAnswerOption.findUnique({
      where: { id }
    });

    if (!option) {
      throw new NotFoundException('Onboarding answer option not found');
    }

    return option;
  }

  async createOnboardingAnswerOption(questionId: string, dto: CreateOnboardingAnswerOptionDto) {

    const question = await this.prisma.onboardingQuestion.findUnique({
      where: { id: questionId }
    });
    if (!question) {
      throw new NotFoundException('Onboarding question not found');
    }

    const existingOption = await this.prisma.onboardingAnswerOption.findUnique({
      where: {
        questionId_code: {
          questionId,
          code: dto.code
        }
      }
    });

    if (existingOption) {
      throw new ConflictException(`Onboarding answer option with code ${dto.code} already exists`);
    }
    const option = await this.prisma.onboardingAnswerOption.create({
      data: {
        ...dto,
        question: { connect: { id: questionId } }
      }
    });
    return option;
  }

  async updateOnboardingAnswerOption(
    id: string,
    dto: UpdateOnboardingAnswerOptionDto
  ) {
    const existingOption = await this.prisma.onboardingAnswerOption.findUnique({
      where: { id }
    });
    if (!existingOption) {
      throw new NotFoundException('Onboarding answer option not found');
    }

    const existingOptionCode = await this.prisma.onboardingAnswerOption.findUnique({
      where: {
        questionId_code: {
          code: dto.code,
          questionId: existingOption.questionId
        }
      }
    });

    if (existingOptionCode && existingOptionCode.id !== id) {
      throw new ConflictException(`Onboarding answer option with code ${dto.code} already exists`);
    }

    const option = await this.prisma.onboardingAnswerOption.update({
      where: { id },
      data: { ...dto }
    });
    return option;
  }

  async deleteOnboardingAnswerOption(id: string) {
    const option = await this.prisma.onboardingAnswerOption.findUnique({
      where: { id }
    });

    if (!option) {
      throw new NotFoundException('Onboarding answer option not found');
    }
    await this.prisma.onboardingAnswerOption.delete({
      where: { id }
    });
    return 'Answer option deleted successfully';
  }

  // async getOnboardingQuestions(
  //   userId: string,
  // ): Promise<PaginatedOnboardingQuestionsResponseDto> {
  //   const { page = 1, limit = 10, ...filterData } = filters;
  //   const skip = (page - 1) * limit;

  //   const user = await this.prisma.user.findUnique({
  //     where: { id: userId },
  //     select: { ageGroup: true, maritalStatusId: true, sexId: true, mode: true }
  //   });

  //   if (!user) {
  //     throw new NotFoundException('User not found');
  //   }

  //   const whereClause = {
  //     AND: [
  //       { OR: [{ userMode: user.mode }, { userMode: null }] },
  //       { OR: [{ ageGroup: user.ageGroup }, { ageGroup: null }] },
  //       { OR: [{ maritalStatusId: user.maritalStatusId }, { maritalStatusId: null }] },
  //       { OR: [{ sexId: user.sexId }, { sexId: null }] },
  //       ...(filterData.userMode ? [{ userMode: filterData.userMode }] : []),
  //       ...(filterData.ageGroup ? [{ ageGroup: filterData.ageGroup }] : []),
  //       ...(filterData.maritalStatusId ? [{ maritalStatusId: filterData.maritalStatusId }] : []),
  //       ...(filterData.sexId ? [{ sexId: filterData.sexId }] : []),
  //       ...(filterData.isCritical !== undefined ? [{ isCritical: filterData.isCritical }] : [])
  //     ]
  //   };

  //   const [questions, total] = await Promise.all([
  //     this.prisma.onboardingQuestion.findMany({
  //       where: whereClause,
  //       include: { answerOptions: true },
  //       skip,
  //       take: limit,
  //       orderBy: [{ isCritical: 'desc' }, { createdAt: 'asc' }]
  //     }),
  //     this.prisma.onboardingQuestion.count({ where: whereClause })
  //   ]);

  //   const totalPages = Math.ceil(total / limit);

  //   return {
  //     questions: questions.map(question => this.mapToQuestionResponse(question)),
  //     total,
  //     page,
  //     limit,
  //     totalPages,
  //     hasNextPage: page < totalPages,
  //     hasPrevPage: page > 1
  //   };
  // }

  // async getCriticalQuestions(userId: string): Promise<OnboardingQuestionResponseDto[]> {
  //   const user = await this.prisma.user.findUnique({
  //     where: { id: userId },
  //     select: { ageGroup: true, maritalStatusId: true, sexId: true, mode: true }
  //   });

  //   if (!user) {
  //     throw new NotFoundException('User not found');
  //   }

  //   const questions = await this.prisma.onboardingQuestion.findMany({
  //     where: {
  //       isCritical: true,
  //       AND: [
  //         { OR: [{ userMode: user.mode }, { userMode: null }] },
  //         { OR: [{ ageGroup: user.ageGroup }, { ageGroup: null }] },
  //         { OR: [{ maritalStatusId: user.maritalStatusId }, { maritalStatusId: null }] },
  //         { OR: [{ sexId: user.sexId }, { sexId: null }] }
  //       ]
  //     },
  //     include: { answerOptions: true },
  //     orderBy: { createdAt: 'asc' }
  //   });

  //   return questions.map(question => this.mapToQuestionResponse(question));
  // }

  calculateAge(dob: Date): number {
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();

    // If birthday hasn't occurred yet this year, subtract 1
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }

    return age;
  }

  async getOnboardingCriticalQuestionForUser(userId: string, limit: number = 10, cursor?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        UserMode: true,
        AdditionalUserInfo: true
      },
    });

    const age = user?.AdditionalUserInfo?.dateOfBirth ? this.calculateAge(user.AdditionalUserInfo.dateOfBirth) : null;
    const ageGroup = age ? await this.prisma.ageGroup.findFirstOrThrow({
      where: {
        minAge: { lte: age },
        maxAge: { gte: age }
      }
    }) : null;

    // Build the where clause conditionally
    const whereClause: any = {
      AND: [
        {
          OR: [
            { userMode: { none: {} } },
            { userMode: { some: { id: { in: user.UserMode.map(m => m.modeId) } } } }
          ]
        },
        ...(ageGroup ? [{
          OR: [
            { ageGroup: { none: {} } },
            { ageGroup: { some: { id: ageGroup.id } } }
          ]
        }] : []),
        ...(user?.AdditionalUserInfo?.maritalStatusId ? [{
          OR: [
            { maritalStatus: { none: {} } },
            { maritalStatus: { some: { id: user.AdditionalUserInfo.maritalStatusId } } }
          ]
        }] : []),
        {
          OR: [
            { sex: { none: {} } },
            ...(user?.sexId ? [{ sex: { some: { id: user.sexId } } }] : [])
          ]
        },
        { isCritical: true },
        { answers: { none: { userId } } }
      ]
    };

    const questions = await this.prisma.onboardingQuestion.findMany({
      where: whereClause,
      take: limit + 1,
      cursor: cursor ? { id: cursor } : undefined,
      include: { answerOptions: true },
      orderBy: { order: 'asc' }
    });

    if (questions.length === 0) {
      throw new NotFoundException('Onboarding Questions not found for the user.')
    }

    let nextCursor: string | null = null;
    if (questions.length > limit) {
      const nextItem = questions.pop();
      nextCursor = nextItem?.id || null;
    }

    return {
      data: questions,
      meta: {
        nextCursor,
        hasMore: nextCursor !== null,
        limit,
      }
    };
  }

  async getOnboardingQuestionForUser(userId: string, limit: number = 10, cursor?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        UserMode: true,
        AdditionalUserInfo: true
      },
    });

    const age = user?.AdditionalUserInfo?.dateOfBirth ? this.calculateAge(user.AdditionalUserInfo.dateOfBirth) : null;
    const ageGroup = await this.prisma.ageGroup.findFirst({
      where: age ? {
        minAge: { lte: age },
        maxAge: { gte: age }
      } : undefined
    });

    const whereClause: any = {
      AND: [
        {
          OR: [
            { userMode: { none: {} } },
            { userMode: { some: { id: { in: user.UserMode.map(m => m.modeId) } } } }
          ]
        },
        ...(ageGroup ? [{
          OR: [
            { ageGroup: { none: {} } },
            { ageGroup: { some: { id: ageGroup.id } } }
          ]
        }] : []),
        ...(user?.AdditionalUserInfo?.maritalStatusId ? [{
          OR: [
            { maritalStatus: { none: {} } },
            { maritalStatus: { some: { id: user.AdditionalUserInfo.maritalStatusId } } }
          ]
        }] : []),
        {
          OR: [
            { sex: { none: {} } },
            ...(user?.sexId ? [{ sex: { some: { id: user.sexId } } }] : [])
          ]
        },
        { answers: { none: { userId } } }
      ]
    };

    const questions = await this.prisma.onboardingQuestion.findMany({
      where: whereClause,
      take: limit + 1, // fetch one extra item to check if there's a next page
      cursor: cursor ? { id: cursor } : undefined,
      include: { answerOptions: true },
      orderBy: { order: 'asc' }
    });

    if (questions.length === 0 || !questions) {
      throw new NotFoundException('Onboarding Questions not found for the user.')
    }

    // determine if there is a next page
    let nextCursor: string | null = null;
    if (questions.length > limit) {
      const nextItem = questions.pop(); // remove the extra one
      nextCursor = nextItem?.id || null;
    }

    return {
      data: questions,
      meta: {
        nextCursor,
        hasMore: nextCursor !== null,
        limit,
      }
    };
  }

  async getOnboardingQuestionByIdForUser(userId: string, questionId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        AdditionalUserInfo: true,
        UserMode: true
      }
    });
    const age = user?.AdditionalUserInfo?.dateOfBirth ? this.calculateAge(user.AdditionalUserInfo.dateOfBirth) : null;
    const ageGroup = age ? await this.prisma.ageGroup.findFirst({
      where: {
        minAge: { lte: age },
        maxAge: { gte: age }
      }
    }) : null;
    const whereClause: any = {
      AND: [
        {
          OR: [
            { userMode: { none: {} } },
            { userMode: { some: { id: { in: user.UserMode.map(m => m.modeId) } } } }
          ]
        },
        ...(ageGroup ? [{
          OR: [
            { ageGroup: { none: {} } },
            { ageGroup: { some: { id: ageGroup.id } } }
          ]
        }] : []),
        ...(user?.AdditionalUserInfo?.maritalStatusId ? [{
          OR: [
            { maritalStatus: { none: {} } },
            { maritalStatus: { some: { id: user.AdditionalUserInfo.maritalStatusId } } }
          ]
        }] : []),
        {
          OR: [
            { sex: { none: {} } },
            ...(user?.sexId ? [{ sex: { some: { id: user.sexId } } }] : [])
          ]
        }
      ]
    };

    const question = await this.prisma.onboardingQuestion.findFirst({
      where: {
        id: questionId,
        AND: whereClause.AND
      },
      include: { answerOptions: true }
    });
    if (!question) {
      throw new NotFoundException('Onboarding question not found for the user');
    }
    return question;
  }

  async submitUserOnboardingAnswer(
    userId: string,
    dto: OnboardingAnswerResponse
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        AdditionalUserInfo: true,
        UserMode: true
      }
    });
    const age = user?.AdditionalUserInfo?.dateOfBirth ? this.calculateAge(user.AdditionalUserInfo.dateOfBirth) : null;
    const ageGroup = age ? await this.prisma.ageGroup.findFirst({
      where: {
        minAge: { lte: age },
        maxAge: { gte: age }
      }
    }) : null;
    const whereClause: any = {
      AND: [
        {
          OR: [
            { userMode: { none: {} } },
            { userMode: { some: { id: { in: user.UserMode.map(m => m.modeId) } } } }
          ]
        },
        ...(ageGroup ? [{
          OR: [
            { ageGroup: { none: {} } },
            { ageGroup: { some: { id: ageGroup.id } } }
          ]
        }] : []),
        ...(user?.AdditionalUserInfo?.maritalStatusId ? [{
          OR: [
            { maritalStatus: { none: {} } },
            { maritalStatus: { some: { id: user.AdditionalUserInfo.maritalStatusId } } }
          ]
        }] : []),
        {
          OR: [
            { sex: { none: {} } },
            ...(user?.sexId ? [{ sex: { some: { id: user.sexId } } }] : [])
          ]
        }
      ]
    };

    const errors = [];

    for (const answerDto of dto.cervicalAnswers) {
      const question = await this.prisma.onboardingQuestion.findFirst({
        where: {
          id: answerDto.questionId,
          AND: whereClause.AND
        },
        include: { answerOptions: true }
      });
      if (!question) {
        errors.push(`Question with ID ${answerDto.questionId} not found`);
        continue;
      }
      // Validate answer based on question type
      if (
        (question.answerType === 'TEXT' && answerDto.valueText === undefined) ||
        (question.answerType === 'NUMBER' && answerDto.valueNumber === undefined) ||
        (question.answerType === 'BOOLEAN' && answerDto.valueBoolean === undefined) ||
        (question.answerType === 'DATE' && answerDto.valueDate === undefined) ||
        (question.answerType === 'SINGLE_CHOICE' && (!answerDto.OnboardingAnswerSelectedOption || answerDto.OnboardingAnswerSelectedOption.length !== 1)) ||
        (question.answerType === 'MULTI_CHOICE' && (!answerDto.OnboardingAnswerSelectedOption || answerDto.OnboardingAnswerSelectedOption.length === 0))
      ) {
        errors.push(
          `Answer type mismatch for question id ${answerDto.questionId}: expected ${question.answerType}`
        );
        continue;
      }
      // If answer options are provided, check if they belong to the question
      if (answerDto.OnboardingAnswerSelectedOption && answerDto.OnboardingAnswerSelectedOption.length > 0) {
        // const validOptionIds = new Set(
        //   question.answerOptions.map(opt => opt.id)
        // );
        for (const option of answerDto.OnboardingAnswerSelectedOption) {
          const answerOption = await this.prisma.onboardingAnswerOption.findUnique({
            where: {
              id: option.answerOptionId,
              questionId: answerDto.questionId
            }
          });
          if (!answerOption) {
            errors.push(
              `Answer option id ${option.answerOptionId} does not belong to question id ${answerDto.questionId}`
            );
          }
        }
      }
    }

    if (errors.length > 0) {
      throw new BadRequestException(errors.join('; '));
    }

    const createdAnswers = [];
    for (const answerDto of dto.cervicalAnswers) {
      const answer = await this.prisma.userOnboardingAnswer.upsert({
        where: {
          userId_questionId: { userId, questionId: answerDto.questionId }
        },
        update: {
          valueText: answerDto.valueText,
          valueNumber: answerDto.valueNumber,
          valueBoolean: answerDto.valueBoolean,
          valueDate: answerDto.valueDate,
          OnboardingAnswerSelectedOption: {
            deleteMany: {},
            create: answerDto.OnboardingAnswerSelectedOption?.map(option => ({
              answerOptionId: option.answerOptionId
            })) || []
          }
        },
        create: {
          userId,
          questionId: answerDto.questionId,
          valueText: answerDto.valueText,
          valueNumber: answerDto.valueNumber,
          valueBoolean: answerDto.valueBoolean,
          valueDate: answerDto.valueDate,
          OnboardingAnswerSelectedOption: {
            create: answerDto.OnboardingAnswerSelectedOption?.map(option => ({
              answerOptionId: option.answerOptionId
            })) || []
          }
        }
      });
      createdAnswers.push(answer);
    }
    return createdAnswers;
  }


  async getUserOnboardingAnswers(userId: string, limit: number = 5, cursor?: string) {
    const answers = await this.prisma.userOnboardingAnswer.findMany({
      where: { userId },
      take: limit + 1, // fetch one extra item to check if there's a next page
      cursor: cursor ? { id: cursor } : undefined,
      include: {
        OnboardingAnswerSelectedOption: {
          include: { answerOption: true }
        },
        question: true
      },
      orderBy: { createdAt: 'asc' }
    });

    if (answers.length === 0 || !answers) {
      throw new NotFoundException('No onboarding answers found for the user');
    }
    return answers;
  }

  // async getUserOnboardingProgress(userId: string): Promise < UserOnboardingProgressResponseDto > {
  //     const user = await this.prisma.user.findUnique({
  //       where: { id: userId },
  //       select: { ageGroup: true, maritalStatusId: true, sexId: true, mode: true }
  //     });

  //     if(!user) {
  //       throw new NotFoundException('User not found');
  //     }

  //   const whereClause = {
  //       AND: [
  //         { OR: [{ userMode: user.mode }, { userMode: null }] },
  //         { OR: [{ ageGroup: user.ageGroup }, { ageGroup: null }] },
  //         { OR: [{ maritalStatusId: user.maritalStatusId }, { maritalStatusId: null }] },
  //         { OR: [{ sexId: user.sexId }, { sexId: null }] }
  //       ]
  //     };

  //     const [totalQuestions, totalCriticalQuestions, answeredQuestions] = await Promise.all([
  //       this.prisma.onboardingQuestion.count({ where: whereClause }),
  //       this.prisma.onboardingQuestion.count({ where: { ...whereClause, isCritical: true } }),
  //       this.prisma.userOnboardingAnswer.count({ where: { userId } })
  //     ]);

  //     const answeredCriticalQuestions = await this.prisma.userOnboardingAnswer.count({
  //       where: {
  //         userId,
  //         question: { ...whereClause, isCritical: true }
  //       }
  //     });

  //     const completionPercentage = totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0;

  //     return {
  //       userId,
  //       totalQuestions,
  //       answeredQuestions,
  //       totalCriticalQuestions,
  //       answeredCriticalQuestions,
  //       completionPercentage: Math.round(completionPercentage * 100) / 100,
  //       criticalQuestionsCompleted: answeredCriticalQuestions >= totalCriticalQuestions
  //     };
  //   }

  // private mapToQuestionResponse(question: any): OnboardingQuestionResponseDto {
  //   return {
  //     id: question.id,
  //     text: question.text,
  //     // category: question.category,
  //     userMode: question.userMode,
  //     ageGroup: question.ageGroup,
  //     maritalStatusId: question.maritalStatusId,
  //     sexId: question.sexId,
  //     isCritical: question.isCritical,
  //     answerOptions: question.answerOptions.map(option => ({
  //       id: option.id,
  //       text: option.text,
  //       value: option.value,
  //       createdAt: option.createdAt,
  //       updatedAt: option.updatedAt
  //     })),
  //     createdAt: question.createdAt,
  //     updatedAt: question.updatedAt
  //   };
  // }

  // private mapToUserAnswerResponse(answer: any): UserOnboardingAnswerResponseDto {
  //   return {
  //     id: answer.id,
  //     userId: answer.userId,
  //     questionId: answer.questionId,
  //     answer: answer.answer,
  //     createdAt: answer.createdAt,
  //     updatedAt: answer.updatedAt
  //   };
  // }
}
