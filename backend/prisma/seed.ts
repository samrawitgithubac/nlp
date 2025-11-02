import { PrismaClient } from "@prisma/client";

import { ApprovalStatus, InstitutionType, InternalRole, MaritalStatus, Mode, Profession, Religion, Role, Sex } from "../src/auth/enum/auth.enum";
import { BreastSelfExamSymptom, ExaminationMethod } from "../src/breast-self-examination/enum/breast-self-examination.enum";
import * as argon2 from "argon2";
import { createAgeGroups, createOnboardingQuestions } from "./onboardingSeed";

const prisma = new PrismaClient();

async function main() {
    // Seed Examination Methods if empty
    const methodCount = await prisma.examinationMethod.count();
    if (methodCount <= Object.keys(ExaminationMethod).length) {
        for (const method of Object.values(ExaminationMethod)) {
            await prisma.examinationMethod.upsert({
                where: { name: method },
                update: {},
                create: {
                    name: method
                }
            });
        }
    }

    // Seed breast exam symptoms if empty
    const symptomCount = await prisma.breastSelfExamSymptom.count();
    if (symptomCount <= Object.keys(BreastSelfExamSymptom).length) {
        for (const symptom of Object.values(BreastSelfExamSymptom)) {
            await prisma.breastSelfExamSymptom.upsert({
                where: { name: symptom },
                update: {},
                create: { name: symptom },
            });
        }
    }

    // Seed roles 
    await prisma.role.update({
        where: {
            type: 'medicalStaff'
        },
        data: { type: Role.professional }
    });

    for (const role of Object.values(Role)) {
        await prisma.role.upsert({
            where: { type: role },
            update: {},
            create: { type: role },
        });
    }
    for (const internalRole of Object.values(InternalRole)) {
        await prisma.role.upsert({
            where: { type: internalRole },
            update: {},
            create: { type: internalRole },
        });
    }


    // Seed sex types if empty
    const sexCount = await prisma.sex.count();
    if (sexCount <= Object.keys(Sex).length) {
        for (const sex of Object.values(Sex)) {
            await prisma.sex.upsert({
                where: { type: sex },
                update: {},
                create: { type: sex },
            });
        }
    }

    // Seed marital status if empty
    await prisma.maritalStatus.deleteMany({
        where: {
            OR: [
                { type: 'divorced' },
                { type: 'widowed' },
                { type: 'single parent'},
                { type: 'single-parent'},
                { type: 'singleParent'},
                { type: 'singleparent'}

            ]
        }
    });
    for (const maritalStatus of Object.values(MaritalStatus)) {
        await prisma.maritalStatus.upsert({
            where: { type: maritalStatus },
            update: {},
            create: { type: maritalStatus },
        });
    }

    // Seed religion if empty
    const religionCount = await prisma.religion.count();
    if (religionCount <= Object.keys(Religion).length) {
        for (const religion of Object.values(Religion)) {
            await prisma.religion.upsert({
                where: { type: religion },
                update: {},
                create: {
                    type: religion
                }
            });
        }
    }

    // Seed professions if empty
    const professionCount = await prisma.profession.count();
    if (professionCount <= Object.keys(Profession).length) {
        for (const profession of Object.values(Profession)) {
            await prisma.profession.upsert({
                where: { name: profession },
                update: {},
                create: { name: profession },
            });
        }
    }

    // Seed inistitutionsTypes if empty
    const institutionTypeCount = await prisma.institutionType.count();
    if (institutionTypeCount <= Object.keys(InstitutionType).length) {
        for (const institutionType of Object.values(InstitutionType)) {
            await prisma.institutionType.upsert({
                where: { name: institutionType },
                update: {},
                create: {
                    name: institutionType
                }
            });
        }
    }


    // Seed Symptom Categories and Types if empty
    const categoryCount = await prisma.symptomCategory.count();
    if (categoryCount === 0) {
        const categories = [
            {
                name: 'Physical',
                symptoms: [
                    'Fatigue/exhaustion',
                    'Headaches',
                    'Muscle tension/pain',
                    'Nausea/digestive issues',
                    'Dizziness/lightheadedness',
                    'Rapid heartbeat',
                    'Shortness of breath',
                    'Trembling/shaking',
                    'Sleep disturbances',
                    'Appetite changes',
                ],
            },
            {
                name: 'Mental/Emotional',
                symptoms: [
                    'Anxiety/nervousness',
                    'Depressed mood',
                    'Irritability/agitation',
                    'Emotional numbness',
                    'Hopelessness',
                    'Overwhelm',
                    'Guilt/shame',
                    'Mood swings',
                    'Loneliness/isolation',
                    'Panic attacks',
                    'Low self-worth',
                    'Paranoia/suspiciousness',
                    'Emotional hypersensitivity',
                    'Apathy/lack of motivation',
                    'Suicidal ideation',
                ],
            },
            {
                name: 'Cognitive',
                symptoms: [
                    'Brain fog/confusion',
                    'Difficulty concentrating',
                    'Memory lapses',
                    'Racing thoughts',
                    'Indecisiveness',
                    'Catastrophizing',
                    'Intrusive thoughts',
                    'Poor problem-solving',
                ],
            },
            {
                name: 'Behavioral',
                symptoms: [
                    'Social withdrawal',
                    'Procrastination',
                    'Restlessness/fidgeting',
                    'Avoidance',
                    'Impulsivity/risk-taking',
                    'Substance misuse',
                    'Self-harm urges',
                    'Changes in hygiene',
                ],
            },
            {
                name: 'Sensory',
                symptoms: [
                    'Sensory overload',
                    'Dissociation',
                    'Heightened startle response',
                ],
            },
            {
                name: 'Other',
                symptoms: [
                    'Psychosomatic symptoms',
                    'Libido changes',
                    'Time perception distortion',
                    'Identity confusion',
                ],
            },
        ];

        for (const category of categories) {
            const createdCategory = await prisma.symptomCategory.upsert({
                where: { name: category.name },
                update: {},
                create: { name: category.name },
            });
            for (const symptom of category.symptoms) {
                await prisma.symptomType.upsert({
                    where: { name: symptom },
                    update: {},
                    create: { categoryId: createdCategory.id, name: symptom },
                });
            }
        }
    }

    // Seed approvalstatus if empty
    const approvalStatusCount = await prisma.approvalStatus.count();
    if (approvalStatusCount <= Object.keys(ApprovalStatus).length) {
        for (const status of Object.values(ApprovalStatus)) {
            await prisma.approvalStatus.upsert({
                where: { name: status },
                update: {},
                create: {
                    name: status
                }
            });
        }
    }

    // Seed Internal User for testing purposes

    const InternalUsers = {
        medicalTeam: {
            name: 'medical team',
            username: 'medicalteam',
            email: 'medcalteam@gmail.com',
            password: 'password',
            role: InternalRole.medicalTeam,
        },
        admin: {
            name: 'admin',
            username: 'admin',
            email: 'admin@gmail.com',
            password: 'password',
            role: InternalRole.admin,
        },
    }
    for (const user of Object.values(InternalUsers)) {
        user.password = await argon2.hash(user.password);
        await prisma.internalUser.upsert({
            where: { email: user.email },
            update: {},
            create: {
                name: user.name,
                username: user.username,
                email: user.email,
                password: user.password, // In a real app, hash this password
                role: {
                    connect: { type: user.role }
                },
            },
        });
    }

    // Seed educational content categories and subcatagories 
    const eduContentCategories = [
        {
            name: 'the menstrual cycle',
            subCategories: [
                'health',
                'sex',
                'lifestyle',
                'menopause',
                'puberty',
            ],
        },
        {
            name: 'contraceptives',
            subCategories: [
                'natural contraceptive methods',
                'modern contraceptives',
            ],
        },
        {
            name: 'getting pregnant',
            subCategories: [
                'planning for pregnancy',
                'trying to conceive',
                'trouble conceiving',
            ],
        },
        {
            name: 'pregnancy',
            subCategories: [
                'pregnancy health',
                'pregnancy week by week',
                'nesting',
                'giving birth',
                'choosing name',
            ],
        },
        {
            name: 'being a mom',
            subCategories: [
                'recovering from birth',
                'adjusting to motherhood',
                'raising a baby',
            ],
        },
        {
            name: 'your health',
            subCategories: [
                'diseases',
                'symptoms',
                'beauty',
                'mental health',
            ],
        },
    ];

    for (const main of eduContentCategories) {
        const createdMain = await prisma.eduMainCategory.upsert({
            where: { name: main.name },
            update: {},
            create: {
                name: main.name,
            },
        });

        for (const sub of main.subCategories) {
            await prisma.eduSubCategory.upsert({
                where: {
                    name_mainCategoryId: {
                        name: sub,
                        mainCategoryId: createdMain.id, // ✅ Properly set now
                    },
                },
                update: {},
                create: {
                    name: sub,
                    mainCategoryId: createdMain.id,
                },
            });
        }
    }


    // Seed pregnancy trimesters and symptoms
    const trimesterData = [
        {
            name: 'First Trimester',
            startWeek: 1,
            endWeek: 12,
            symptoms: [
                "Nausea/morning sickness",
                "Vomiting",
                "Fatigue",
                "Breast tenderness",
                "Mood swings",
                "Headaches",
                "Food aversions or cravings",
                "Frequent urination",
                "Constipation",
                "Dizziness or lightheadedness",
                "Heartburn or indigestion"
            ]
        },
        {
            name: 'Second Trimester',
            startWeek: 13,
            endWeek: 27,
            symptoms: [
                "Back pain",
                "Round ligament pain",
                "Swelling of feet, ankles, or hands (edema)",
                "Skin changes (stretch marks, hyperpigmentation)",
                "Fetal movements/kick counts",
                "Heartburn or acid reflux",
                "Varicose veins",
                "Nasal congestion or bleeding gums",
                "Shortness of breath or breathing difficulty",
                "Leg cramps",
                "Gum sensitivity"
            ]
        },
        {
            name: 'Third Trimester',
            startWeek: 28,
            endWeek: 40,
            symptoms: [
                "Contractions (Braxton Hicks vs true labor)",
                "Sleep disturbances or insomnia",
                "Increased swelling (edema)",
                "Pelvic pressure or discomfort",
                "Shortness of breath",
                "Frequent urination",
                "Backache or sciatica",
                "Hemorrhoids",
                "Varicose veins",
                "Leg cramps",
                "Braxton Hicks contractions"
            ]
        }
    ];
    for (const trimester of trimesterData) {
        const createdTrimester = await prisma.pregnancyTrimester.upsert({
            where: { name: trimester.name },
            update: {},
            create: {
                name: trimester.name,
                startWeek: trimester.startWeek,
                endWeek: trimester.endWeek
            }
        });

        for (const symptom of trimester.symptoms) {
            await prisma.pregnancySymptom.upsert({
                where: {
                    trimesterId_name: {
                        trimesterId: createdTrimester.id,
                        name: symptom
                    }
                },
                update: {},
                create: {
                    name: symptom,
                    trimesterId: createdTrimester.id
                }
            });
        }
    }

    // Seed User Modes if empty
    for (const mode of Object.values(Mode)) {
        await prisma.mode.upsert({
            where: { name: mode },
            update: {},
            create: {
                name: mode
            }
        });
    }

    // Seed Cervical Screening Questionnaire and Questions
    const cervicalQuestionnaireData = [
        {
            title: "Cervical Cancer Screening Questionnaire for Adults",
            code: "CERVICAL_CANCER_SCREENING_ADULT",
            mode: Mode.ADULT,
            questions: [
                {
                    question: "What is your age? (Just for confirmation)",
                    answerType: "SINGLE_CHOICE",
                    code: "AGE",
                    order: 1,
                    options: [
                        { label: "Under 25", code: "UNDER_25" },
                        { label: "25–29", code: "25_29" },
                        { label: "30–49", code: "30_49" },
                        { label: "50 and above", code: "50_ABOVE" }
                    ]
                },
                {
                    question: "Have you ever had a cervical cancer screening previously?",
                    answerType: "SINGLE_CHOICE",
                    code: "PREV_SCREEN",
                    order: 2,
                    options: [
                        { label: "Yes (Specify year)", code: "YES_YEAR" },
                        { label: "No", code: "NO" },
                        { label: "I’m not sure", code: "NOT_SURE" }
                    ]
                },
                {
                    question: "Do you know if you're living with HIV?",
                    answerType: "SINGLE_CHOICE",
                    code: "HIV_STATUS",
                    order: 3,
                    options: [
                        { label: "Yes", code: "YES" },
                        { label: "No", code: "NO" },
                        { label: "Prefer not to say", code: "PREFER_NOT" }
                    ]
                },
                {
                    question: "Have you experienced any of the following recently? (Select all that apply)",
                    answerType: "MULTI_CHOICE",
                    code: "SYMPTOMS",
                    order: 4,
                    options: [
                        { label: "Unusual vaginal bleeding (e.g., after sex or between periods)", code: "BLEEDING" },
                        { label: "Pelvic pain", code: "PELVIC_PAIN" },
                        { label: "Pain during intercourse", code: "PAIN_INTERCOURSE" },
                        { label: "None of the above", code: "NONE" }
                    ]
                },
                {
                    question: "Would you like to connect with a health professional for more advice or help booking a screening?",
                    answerType: "SINGLE_CHOICE",
                    code: "CONNECT_HEALTH_PRO",
                    order: 5,
                    options: [
                        { label: "Yes, connect me", code: "YES" },
                        { label: "Not now", code: "NOT_NOW" }
                    ]
                },
                {
                    question: "Do you want to share your answers with a nearby doctor or clinic?",
                    answerType: "SINGLE_CHOICE",
                    code: "SHARE_DOCTOR",
                    order: 6,
                    options: [
                        { label: "Yes", code: "YES" },
                        { label: "No", code: "NO" }
                    ]
                },
                {
                    question: "Do you want to share your answers with your spouse? (Be noted this question is initiated if and only if she have a husband?)",
                    answerType: "SINGLE_CHOICE",
                    code: "SHARE_SPOUSE",
                    order: 7,
                    options: [
                        { label: "Yes", code: "YES" },
                        { label: "No", code: "NO" }
                    ]
                },
            ]
        },
        {
            title: "Cervical Cancer Screening Questionnaire for Partners",
            code: "CERVICAL_CANCER_SCREENING_PARTNER",
            mode: Mode.PARTNER,
            questions: [
                {
                    question: "Do you know if your spouse has had a cervical cancer screening before?",
                    answerType: "SINGLE_CHOICE",
                    code: "SPOUSE_PREV_SCREEN",
                    order: 1,
                    options: [
                        { label: "Yes (I know the date)", code: "YES_DATE" },
                        { label: "Yes (but I don't know the date)", code: "YES_NO_DATE" },
                        { label: "No", code: "NO" },
                        { label: "I'm not sure", code: "NOT_SURE" }
                    ]
                },
                {
                    question: "Has your spouse received any recommendation to get screened recently?",
                    answerType: "SINGLE_CHOICE",
                    code: "SPOUSE_RECENT_RECOMMEND",
                    order: 2,
                    options: [
                        { label: "Yes", code: "YES" },
                        { label: "No", code: "NO" },
                        { label: "Not sure", code: "NOT_SURE" }
                    ]
                },
                {
                    question: "Would you like to receive reminders about her future cervical screening appointments?",
                    answerType: "SINGLE_CHOICE",
                    code: "REMINDER_FUTURE_APPOINTMENTS",
                    order: 3,
                    options: [
                        { label: "Yes", code: "YES" },
                        { label: "No", code: "NO" }
                    ]
                },
                {
                    question: "Do you want to support her in booking or attending a screening appointment?",
                    answerType: "SINGLE_CHOICE",
                    code: "SUPPORT_BOOKING_ATTENDING",
                    order: 4,
                    options: [
                        { label: "Yes", code: "YES" },
                        { label: "No", code: "NO" },
                        { label: "I'd like to learn more first", code: "LEARN_MORE" }
                    ]
                },
                {
                    question: "Do you want to be notified when she is eligible for cervical cancer screening based on age or health status (with her consent)?",
                    answerType: "SINGLE_CHOICE",
                    code: "NOTIFY_ELIGIBILITY",
                    order: 5,
                    options: [
                        { label: "Yes", code: "YES" },
                        { label: "No", code: "NO" }
                    ]
                },
                {
                    question: "Would you like to receive educational materials about HPV and its impact on couples?",
                    answerType: "SINGLE_CHOICE",
                    code: "EDU_MATERIALS_HPV",
                    order: 6,
                    options: [
                        { label: "Yes", code: "YES" },
                        { label: "No", code: "NO" }
                    ]
                },
                {
                    question: "Do you want to help track or log your spouse’s screening dates (if she allows it)?",
                    answerType: "SINGLE_CHOICE",
                    code: "TRACK_SPOUSE_SCREENING",
                    order: 7,
                    options: [
                        { label: "Yes", code: "YES" },
                        { label: "No", code: "NO" }
                    ]
                },
                {
                    question: "Do you want to receive chatbot-based guidance about HPV and cervical cancer prevention?",
                    answerType: "SINGLE_CHOICE",
                    code: "CHATBOT_GUIDANCE",
                    order: 8,
                    options: [
                        { label: "Yes, now", code: "YES_NOW" },
                        { label: "Remind me later", code: "REMIND_LATER" },
                        { label: "No", code: "NO" }
                    ]
                },
                {
                    question: "Would you like to remain anonymous when interacting through the platform?",
                    answerType: "SINGLE_CHOICE",
                    code: "REMAIN_ANONYMOUS",
                    order: 9,
                    options: [
                        { label: "Yes", code: "YES" },
                        { label: "No", code: "NO" }
                    ]
                }
            ]
        }
    ];

    for (const questionnaire of cervicalQuestionnaireData) {
        const createdQuestionnaire = await prisma.cervicalQuestionnaire.upsert({
            where: { code: questionnaire.code },
            update: {},
            create: {
                title: questionnaire.title,
                code: questionnaire.code,
                mode: {
                    connect: { name: questionnaire.mode },
                }
            },
        });

        for (const question of questionnaire.questions) {
            const createdQuestion = await prisma.cervicalQuestion.upsert({
                where: {
                    questionnaireId_code: {
                        questionnaireId: createdQuestionnaire.id,
                        code: question.code,
                    },
                },
                update: {},
                create: {
                    questionnaireId: createdQuestionnaire.id,
                    question: question.question,
                    answerType: question.answerType as any, // Cast to any if you don't have the enum imported
                    code: question.code,
                    order: question.order,
                },
            });

            if (question.options && question.options.length > 0) {
                for (const option of question.options) {
                    await prisma.cervicalAnswerOption.upsert({
                        where: {
                            questionId_code: {
                                questionId: createdQuestion.id,
                                code: option.code,
                            },
                        },
                        update: {},
                        create: {
                            questionId: createdQuestion.id,
                            label: option.label,
                            code: option.code,
                        },
                    });
                }
            }
        }
    }

    const fertilityTrackingTypes = [
        'calendar-rythm',
        'standard-day',
        'symptothermal',
        'two-day',
        'basal-body-temp',
        'ovulation',
    ]

    for (const type of fertilityTrackingTypes) {
        await prisma.fertilityTrackingType.upsert({
            where: { name: type },
            update: {},
            create: {
                name: type
            }
        });
    }

    // Seed Language Options
    const languages = [
        'english',
        'amharich',
    ]

    for (const lang of languages) {
        await prisma.languageOption.upsert({
            where: { name: lang },
            update: {},
            create: {
                name: lang
            }
        });
    }

    // Seed age groups
    await createAgeGroups();

    // Seed onboaeding questions and options
    await createOnboardingQuestions();

}


main()
    .then(() => {
        console.log('Seeding complete');
    })
    .catch((e) => {
        console.error('Seeding failed:', e);
        process.exit(1);
    })
    .finally(async () => await prisma.$disconnect());

