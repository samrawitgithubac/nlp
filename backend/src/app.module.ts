import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';
import { StandardDayModule } from './standard-day/standard-day.module';
import { CalanderRythmModule } from './calander-rythm/calander-rythm.module';
import { TwoDayModule } from './two-day/two-day.module';
import { BasalBodyTempModule } from './basal-body-temp/basal-body-temp.module';
import { SymptothermalModule } from './symptothermal/symptothermal.module';
import { TwilioModule } from './twilio/twilio.module';
import { FirstPeriodDateModule } from './first-period-date/first-period-date.module';
import { OvulationModule } from './ovulation/ovulation.module';
import { EmailModule } from './email/email.module';
import { NotificationModule } from './notification/notification.module';
import { AccessibilitySettingModule } from './accessibility-setting/accessibility-setting.module';
import { SymptomModule } from './symptom/symptom.module';
import { PregnancyTrackingModule } from './pregnancy/pregnancy.module';
import { EducationalContentModule } from './educational-content/educational-content.module';
import { BreastSelfExaminationModule } from './breast-self-examination/breast-self-examination.module';
import { FitnessTrackingModule } from './fitness-tracking/fitness-tracking.module';
import { NutritionalTrackingModule } from './nutritional-tracking/nutritional-tracking.module';
import { FeedbackModule } from './feedback/feedback.module';

import { LifestyleTrackingModule } from './lifestyle-tracking/lifestyle-tracking.module';
import { ContraceptiveReminderModule } from './contraceptive-reminder/contraceptive-reminder.module';
import { HealthReportModule } from './health-report/health-report.module';
import { FertilityTrackingMethodModule } from './fertility-tracking-method/fertility-tracking-method.module';
import { SchedulerModule } from './scheduler/scheduler.module';
import { OnboardingModule } from './onboarding/onboarding.module';
import { ScheduleModule } from '@nestjs/schedule';
import { CervicalQuestionModule } from './cervical-question/cervical-question.module';
import { FertilityTrackingTypeModule } from './fertility-tracking-type/fertility-tracking-type.module';
import { CervicalRequestModule } from './cervical-request/cervical-request.module';
import { CervicalPatientInfoModule } from './cervical-patient-info/cervical-patient-info.module';
import { CervicalDataLogModule } from './cervical-data-log/cervical-data-log.module';
import { AdditionalUserInfoModule } from './additional-user-info/additional-user-info.module';
import { ServiceModule } from './service/service.module';
import { AgeGroupModule } from './age-group/age-group.module';
import { ChapaModule } from './chapa-gateway/chapa.module';
import { DonationsModule } from './donations/donations.module';
import { PuzzleModule } from './puzzle/puzzle.module';
import { RoleModule } from './role/role.module';
import { ModeModule } from './mode/mode.module';
import { PartnerModeModule } from './partner-mode/partner-mode.module';
import { ProfessionModule } from './profession/profession.module';
import { ReligionModule } from './religion/religion.module';
import { MaritalStatusModule } from './marital-status/marital-status.module';
import { InstitutionTypeModule } from './institution-type/institution-type.module';

import { MammogramTestModule } from './mammogram-test/mammogram-test.module';
import { MedicalCounselingModule } from './medical-counseling copy/medical-counseling.module';
import { AppointmentModule } from './apponitment/appointment.module';
import { QuizModule } from './quiz/quiz.module';
import { LanguageSettingsModule } from './language/language-settings.module';
import { ParentModeModule } from './parent-mode/parent-mode.module';
import { PartnerSymptomTrackingModule } from './partner-symptom-tracking/partner-symptom-tracking.module';
import { ParentSymptomTrackingModule } from './parent-symptom-tracking/parent-symptom-tracking.module';
import { AnonymousModeModule } from './anonymous-mode/anonymous-mode.module';
import { VerificationModule } from './doc-verification/verification.module';
import { TranslationModule } from './translation/translation.module';
import { ChatModule } from './chat/chat.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    AuthModule,
    PrismaModule,
    UserModule,
    StandardDayModule,
    CalanderRythmModule,
    TwoDayModule,
    BasalBodyTempModule,
    SymptothermalModule,
    TwilioModule,
    FirstPeriodDateModule,
    OvulationModule,
    EmailModule,
    NotificationModule,
    AccessibilitySettingModule,
    SymptomModule,
    PregnancyTrackingModule,
    //EducationalContentModule,
    BreastSelfExaminationModule,
    FitnessTrackingModule,
    NutritionalTrackingModule,
    FeedbackModule,
    LifestyleTrackingModule,
    ContraceptiveReminderModule,
    HealthReportModule,
    FertilityTrackingMethodModule,
    SchedulerModule,
    CervicalQuestionModule,
    FertilityTrackingTypeModule,
    CervicalRequestModule,
    CervicalPatientInfoModule,
    CervicalDataLogModule,
    AdditionalUserInfoModule,
    ServiceModule,
    OnboardingModule,
    AgeGroupModule,
    ChapaModule,
    DonationsModule,
    MammogramTestModule,
    MedicalCounselingModule,
    AppointmentModule,
    QuizModule,
    PuzzleModule,
    LanguageSettingsModule,
    RoleModule,
    ModeModule,
    PartnerModeModule,
    ProfessionModule,
    ReligionModule,
    MaritalStatusModule,
    InstitutionTypeModule,
    ParentModeModule,
    PartnerSymptomTrackingModule,
    ParentSymptomTrackingModule,
    ChapaModule,
    DonationsModule,
    MammogramTestModule,
    MedicalCounselingModule,
    AppointmentModule,
    QuizModule,
    PuzzleModule,
    LanguageSettingsModule,
    AnonymousModeModule,
    //VerificationModule,
    TranslationModule,
    ChatModule,
  ],
})
export class AppModule {}
 