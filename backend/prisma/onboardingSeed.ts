import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  // First, create essential enums and base data
//   await createBaseData();
  
  // Create age groups
  await createAgeGroups();
  
  // Create marital statuses
//   await createMaritalStatuses();
  
  // Create user modes
//   await createUserModes();
  
  // Create sexes
//   await createSexes();
  
  // Create languages
//   await createLanguages();
  
  // Create onboarding questions for different user categories
  await createOnboardingQuestions();

  console.log('Database seeding completed!');
}

async function createBaseData() {
  console.log('Creating base data...');
}

export async function createAgeGroups() {
  console.log('Creating age groups...');
  
  const ageGroups = [
    { name: 'age 13-21', minAge: 13, maxAge: 21 },
    { name: 'age 22-35', minAge: 22, maxAge: 35 },
    { name: 'age 36-43', minAge: 36, maxAge: 43 },
    { name: 'age 44-', minAge: 44, maxAge: null },
  ];

  for (const ageGroup of ageGroups) {
    await prisma.ageGroup.upsert({
      where: { name: ageGroup.name },
      update: ageGroup,
      create: ageGroup,
    });
  }
}

async function createMaritalStatuses() {
  console.log('Creating marital statuses...');
  
  const maritalStatuses = [
    { type: 'Single' },
    { type: 'Non-single' },
    { type: 'Married' },
    { type: 'All' }
  ];

  for (const status of maritalStatuses) {
    await prisma.maritalStatus.upsert({
      where: { type: status.type },
      update: status,
      create: status,
    });
  }
}

async function createUserModes() {
  console.log('Creating user modes...');
  
  const modes = [
    { name: 'Adolescent Mode' },
    { name: 'Parent/Guardian Mode' },
    { name: 'Adult Mode' },
    { name: 'Partner Mode' }
  ];

  for (const mode of modes) {
    await prisma.mode.upsert({
      where: { name: mode.name },
      update: mode,
      create: mode,
    });
  }
}

async function createSexes() {
  console.log('Creating sexes...');
  
  const sexes = [
    { type: 'Female' },
    { type: 'Male' }
  ];

  for (const sex of sexes) {
    await prisma.sex.upsert({
      where: { type: sex.type },
      update: sex,
      create: sex,
    });
  }
}

// async function createLanguages() {
//   console.log('Creating languages...');
  
//   // Assuming you have a LanguageOption model
//   await prisma.languageOption.upsert({
//     where: { id: 1 },
//     update: { name: 'English', code: 'en' },
//     create: { id: 1, name: 'English', code: 'en' },
//   });
// }

export async function createOnboardingQuestions() {
  console.log('Creating onboarding questions...');

  const questions = [
    // User 1A: F, Single, Age 13-21, Adolescent Mode - CRITICAL QUESTIONS
    {
      code: 'CYCLE_REGULARITY',
      question: 'How regular are your cycles?',
      answerType: 'SINGLE_CHOICE',
      isCritical: true,
      order: 1,
      ageGroups: ['age 13-21', 'age 22-35', 'age 36-43', 'age 44-'],
      maritalStatuses: ['single', 'married', 'non-single'],
      userModes: ['adolescence', 'adult'],
      sexes: ['female'],
      language: 'english',
      answerOptions: [
        { code: 'ALWAYS_ON_TIME', text: 'Always on time (Standard Day Method)' },
        { code: 'FEW_DAYS_VARIANCE', text: 'A few days early/late (Calendar/Rhythm Method)' },
        { code: 'VERY_IRREGULAR', text: 'Very irregular (I\'d like to log each day)' }
      ]
    },
    {
      code: 'WHY_USE_APP',
      question: 'Why are you using the period app?',
      answerType: 'MULTI_CHOICE',
      isCritical: true,
      order: 2,
      ageGroups: ['age 13-21'],
      maritalStatuses: ['single'],
      userModes: ['adolescence'],
      sexes: ['female'],
      language: 'english',
      answerOptions: [
        { code: 'TRACK_PERIOD', text: 'Track my period' },
        { code: 'UNDERSTAND_BODY', text: 'Understand my body' },
        { code: 'IMPROVE_SKIN_HAIR', text: 'Improve my skin and hair' },
        { code: 'LEARN_BIRTH_CONTROL', text: 'Learn about birth control methods' },
        { code: 'RELIGION_EDUCATION', text: 'Explore religion‑based sex education' },
        { code: 'SCIENCE_EDUCATION', text: 'Explore science‑based sex education' },
        { code: 'MANAGE_SYMPTOMS', text: 'Manage symptoms and moods' },
        { code: 'BODY_IMAGE', text: 'Body Image' }
      ]
    },
    {
      code: 'FIRST_PERIOD_AGE',
      question: 'When did you get your first period?',
      answerType: 'SINGLE_CHOICE',
      isCritical: true,
      order: 14,
      ageGroups: ['age 13-21', 'age 22-35', 'age 36-43', 'age 44-'],
      maritalStatuses: ['single', 'married', 'non-single'],
      userModes: ['adolescence', 'adult'],
      sexes: ['female'],
      language: 'english',
      answerOptions: [
        { code: 'UNDER_8', text: '< 8 years' },
        { code: 'AGE_9', text: '9 years' },
        { code: 'AGE_10', text: '10 years' },
        { code: 'AGE_11', text: '11 years' },
        { code: 'AGE_12', text: '12 years' },
        { code: 'AGE_13', text: '13 years' },
        { code: 'AGE_14', text: '14 years' },
        { code: 'AGE_15', text: '15 years' },
        { code: 'OVER_16', text: '≥ 16 years' }
      ]
    },

    // User 1B: F, Single, Age 13-21, Parent/Guardian Mode - CRITICAL QUESTIONS
    {
      code: 'SUPPORT_RELATIONSHIP',
      question: 'Who are you supporting?',
      answerType: 'MULTI_CHOICE',
      isCritical: true,
      order: 1,
      ageGroups: ['age 13-21', 'age 22-35', 'age 36-43', 'age 44-'],
      maritalStatuses: ['single', 'married', 'non-single'],
      userModes: ['parent'],
      sexes: ['female', 'male'],
      language: 'english',
      answerOptions: [
        { code: 'DAUGHTER', text: 'My daughter' },
        { code: 'NIECE', text: 'My niece' },
        { code: 'SISTER', text: 'My sister' },
        { code: 'OTHER_RELATIONSHIP', text: 'Other (please specify)' }
      ]
    },
    {
      code: 'SUPPORT_AGE',
      question: 'How old is she now?',
      answerType: 'SINGLE_CHOICE',
      isCritical: true,
      order: 2,
      ageGroups: ['age 13-21', 'age 22-35', 'age 36-43', 'age 44-'],
      maritalStatuses: ['single', 'married', 'non-single'],
      userModes: ['parent'],
      sexes: ['female', 'male'],
      language: 'english',
      answerOptions: [
        { code: 'UNDER_9', text: '≤ 9 years' },
        { code: 'AGE_10_12', text: '10-12 years' },
        { code: 'AGE_13_15', text: '13-15 years' },
        { code: 'AGE_16_18', text: '16-18 years' }
      ]
    },

    // User 2A: F, Non-single, Age 13-21, Adolescent Mode
    {
      code: 'SEXUAL_ACTIVITY',
      question: 'Are you currently sexually active?',
      answerType: 'BOOLEAN',
      isCritical: true,
      order: 3,
      ageGroups: ['age 13-21', 'age 22-35', 'age 36-43'],
      maritalStatuses: ['married', 'non-single'],
      userModes: ['adolescence', 'adult'],
      sexes: ['female'],
      language: 'english',
      answerOptions: [
        { code: 'YES', text: 'Yes' },
        { code: 'NO', text: 'No' }
      ]
    },
    {
      code: 'FERTILITY_PLANNING',
      question: 'Are you planning children soon?',
      answerType: 'SINGLE_CHOICE',
      isCritical: false,
      order: 5,
      ageGroups: ['age 13-21', 'age 22-35', 'age 36-43'],
      maritalStatuses: ['married', 'non-single'],
      userModes: ['adolescence', 'adult'],
      sexes: ['female'],
      language: 'english',
      answerOptions: [
        { code: 'YES_CHILDREN', text: 'Yes' },
        { code: 'NO_CHILDREN', text: 'No' },
        { code: 'UNSURE_CHILDREN', text: 'Unsure' }
      ]
    },

    // User 3A: F, Single, Age 22-35, Adult Mode
    {
      code: 'CONTRACEPTION_USE',
      question: 'Have you started any form of contraception?',
      answerType: 'SINGLE_CHOICE',
      isCritical: true,
      order: 18,
      ageGroups: ['age 22-35', 'age 36-43', 'age 44-'],
      maritalStatuses: ['single', 'married', 'non-single'],
      userModes: ['adult'],
      sexes: ['female'],
      language: 'english',
      answerOptions: [
        { code: 'YES_CONTRACEPTION', text: 'Yes' },
        { code: 'NO_CONTRACEPTION', text: 'No' }
      ]
    },

    // User 3C: F, Single, Age 36-43, Adult Mode - CRITICAL LIFE STAGE QUESTION
    {
      code: 'CURRENT_LIFE_STAGE',
      question: 'What is your current life stage?',
      answerType: 'SINGLE_CHOICE',
      isCritical: true,
      order: 1,
      ageGroups: ['age 36-43', 'age 44-'],
      maritalStatuses: ['single', 'married', 'non-single'],
      userModes: ['adult'],
      sexes: ['female'],
      language: 'english',
      answerOptions: [
        { code: 'REGULAR_CYCLES', text: 'Regular cycles' },
        { code: 'IRREGULAR_PERIMENOPAUSE', text: 'Irregular cycles (perimenopause)' },
        { code: 'MENOPAUSE', text: 'No period for 12+ months (menopause)' },
        { code: 'POSTMENOPAUSE', text: 'Postmenopause (past menopause, monitoring symptoms)' }
      ]
    },

    // User 6: M, Married, All ages, Partner Mode
    {
      code: 'PARTNER_SUPPORT_STYLE',
      question: 'How comfortable are you discussing sexual health & STIs?',
      answerType: 'SINGLE_CHOICE',
      isCritical: false,
      order: 10,
      ageGroups: ['age 13-21', 'age 22-35', 'age 36-43', 'age 44-'],
      maritalStatuses: ['married'],
      userModes: ['partner'],
      sexes: ['male'],
      language: 'english',
      answerOptions: [
        { code: 'VERY_COMFORTABLE', text: 'Very' },
        { code: 'SOMEWHAT_COMFORTABLE', text: 'Somewhat' },
        { code: 'PREFER_PRIVATE', text: 'Prefer private learning' }
      ]
    },
    {
      code: 'SYNC_PARTNER_CYCLE',
      question: 'Would you like to sync your partner\'s cycle?',
      answerType: 'BOOLEAN',
      isCritical: true,
      order: 2,
      ageGroups: ['age 13-21', 'age 22-35', 'age 36-43', 'age 44-'],
      maritalStatuses: ['married'],
      userModes: ['partner'],
      sexes: ['male'],
      language: 'english',
      answerOptions: [
        { code: 'YES_SYNC', text: 'Yes' },
        { code: 'NO_SYNC', text: 'No' }
      ]
    }
  ];

  for (const questionData of questions) {
    // Create the question
    const question = await prisma.onboardingQuestion.upsert({
      where: { code: questionData.code },
      update: {
        question: questionData.question,
        answerType: questionData.answerType as any,
        isCritical: questionData.isCritical,
        order: questionData.order,
        language: { connect: { name: questionData.language } }
      },
      create: {
        code: questionData.code,
        question: questionData.question,
        answerType: questionData.answerType as any,
        isCritical: questionData.isCritical,
        order: questionData.order,
        language: { connect: { name: questionData.language } }
      },
    });

    // Connect age groups
    for (const ageGroupName of questionData.ageGroups) {
      const ageGroup = await prisma.ageGroup.findUnique({
        where: { name: ageGroupName }
      });
      if (ageGroup) {
        await prisma.onboardingQuestion.update({
          where: { id: question.id },
          data: {
            ageGroup: {
              connect: { id: ageGroup.id }
            }
          }
        });
      }
    }

    // Connect marital statuses
    for (const statusType of questionData.maritalStatuses) {
      const maritalStatus = await prisma.maritalStatus.findUnique({
        where: { type: statusType }
      });
      if (maritalStatus) {
        await prisma.onboardingQuestion.update({
          where: { id: question.id },
          data: {
            maritalStatus: {
              connect: { id: maritalStatus.id }
            }
          }
        });
      }
    }

    // Connect user modes
    for (const modeName of questionData.userModes) {
      const mode = await prisma.mode.findUnique({
        where: { name: modeName }
      });
      if (mode) {
        await prisma.onboardingQuestion.update({
          where: { id: question.id },
          data: {
            userMode: {
              connect: { id: mode.id }
            }
          }
        });
      }
    }

    // Connect sexes
    for (const sexType of questionData.sexes) {
      const sex = await prisma.sex.findUnique({
        where: { type: sexType }
      });
      if (sex) {
        await prisma.onboardingQuestion.update({
          where: { id: question.id },
          data: {
            sex: {
              connect: { id: sex.id }
            }
          }
        });
      }
    }

    // Create answer options
    for (const optionData of questionData.answerOptions) {
      await prisma.onboardingAnswerOption.upsert({
        where: {
          questionId_code: {
            questionId: question.id,
            code: optionData.code
          }
        },
        update: {
          text: optionData.text
        },
        create: {
          questionId: question.id,
          code: optionData.code,
          text: optionData.text
        }
      });
    }
  }
}

// main()
//   .catch((e) => {
//     console.error('Error during seeding:', e);
//     process.exit(1);
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });