import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { GenerateHealthReportRequestDTO } from './dto';

@Injectable()
export class HealthReportService {
  constructor(private prisma: PrismaService) {}

  /*
  async generateHealthReport(
    userId: string,
    dto: GenerateHealthReportRequestDTO,
  ) {
    try {
      const { startDate, endDate } = dto;

      // Query LifestyleTracking
      const lifestyleData = await this.prisma.lifestyleTracking.findMany({
        where: {
          userId,
          date: { gte: new Date(startDate), lte: new Date(endDate) },
        },
        select: {
          date: true,
          sleepHours: true,
          stressLevel: true,
          notes: true,
        },
      });

      // Query ContraceptiveReminder
      const contraceptiveData = await this.prisma.contraceptiveReminder.findMany({
        where: {
          userId,
          scheduleDate: { gte: new Date(startDate), lte: new Date(endDate) },
        },
        select: { contraceptiveType: true, scheduleDate: true, notes: true },
      });

      // Query Symptoms
      const symptomsData = await this.prisma.symptoms.findMany({
        where: {
          userId,
          date: { gte: new Date(startDate), lte: new Date(endDate) },
        },
        select: { symptomType: true, date: true, intensity: true },
      });

      // Query all menstrual cycle-related models
      const firstPeriodData = await this.prisma.firstPeriodDate.findMany({
        where: {
          userId,
          date: { gte: new Date(startDate), lte: new Date(endDate) },
        },
        select: { date: true, createdAt: true, updatedAt: true },
      });

      const standardDayData = await this.prisma.standardDayMethod.findMany({
        where: {
          userId,
          firstPeriodDate: { gte: new Date(startDate), lte: new Date(endDate) },
        },
        select: {
          firstPeriodDate: true,
          noDays: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      const calendarRhythmData = await this.prisma.calendarRythmMethod.findMany({
        where: {
          userId,
          firstPeriodDate: { gte: new Date(startDate), lte: new Date(endDate) },
        },
        select: {
          firstPeriodDate: true,
          shortestNoDays: true,
          longestNoDays: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      const twoDayData = await this.prisma.twoDayMethod.findMany({
        where: {
          userId,
          date: { gte: new Date(startDate), lte: new Date(endDate) },
        },
        select: {
          date: true,
          cerSecStatus: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      const ovulationData = await this.prisma.ovulationMethod.findMany({
        where: {
          userId,
          date: { gte: new Date(startDate), lte: new Date(endDate) },
        },
        select: {
          date: true,
          bleedingStatus: true,
          cerSecStatus: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      const basalBodyTempData = await this.prisma.basalBodyTempMethod.findMany({
        where: {
          userId,
          date: { gte: new Date(startDate), lte: new Date(endDate) },
        },
        select: {
          date: true,
          temp: true,
          tempStatus: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      const symptothermalData = await this.prisma.symptothermalMethod.findMany({
        where: {
          userId,
          date: { gte: new Date(startDate), lte: new Date(endDate) },
        },
        select: {
          date: true,
          bleedingStatus: true,
          cerSecStatus: true,
          temp: true,
          tempStatus: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      // Check if any data exists
      if (
        !lifestyleData.length &&
        !contraceptiveData.length &&
        !symptomsData.length &&
        !firstPeriodData.length &&
        !standardDayData.length &&
        !calendarRhythmData.length &&
        !twoDayData.length &&
        !ovulationData.length &&
        !basalBodyTempData.length &&
        !symptothermalData.length
      ) {
        throw new NotFoundException('Insufficient data to generate report.');
      }

      // Handle notes with fallback
      const lifestyleWithNotes = lifestyleData.map((d) => ({
        ...d,
        notes: d.notes || 'No notes provided',
      }));
      const contraceptiveWithNotes = contraceptiveData.map((d) => ({
        ...d,
        notes: d.notes || 'No notes provided',
      }));
      const symptomsWithNotes = symptomsData.map((d) => ({
        ...d,
        notes: 'No notes provided',
      }));

      // Generate notes summary
      const notesSummary = {
        lifestyleNotes: lifestyleWithNotes.length
          ? lifestyleWithNotes.map((d) => ({ date: d.date, note: d.notes }))
          : [],
        contraceptiveNotes: contraceptiveWithNotes.length
          ? contraceptiveWithNotes.map((d) => ({
              date: d.scheduleDate,
              note: d.notes,
            }))
          : [],
        symptomsNotes: symptomsWithNotes.length
          ? symptomsWithNotes.map((d) => ({ date: d.date, note: d.notes }))
          : [],
      };

      // Combine menstrual cycle data
      const menstrualCycles = {
        firstPeriodDates: firstPeriodData.map((m) => ({
          date: m.date,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
        })),
        standardDayMethods: standardDayData.map((m) => ({
          firstPeriodDate: m.firstPeriodDate,
          noDays: m.noDays,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
        })),
        calendarRhythmMethods: calendarRhythmData.map((m) => ({
          firstPeriodDate: m.firstPeriodDate,
          shortestNoDays: m.shortestNoDays,
          longestNoDays: m.longestNoDays,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
        })),
        twoDayMethods: twoDayData.map((m) => ({
          date: m.date,
          cerSecStatus: m.cerSecStatus,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
        })),
        ovulationMethods: ovulationData.map((m) => ({
          date: m.date,
          bleedingStatus: m.bleedingStatus,
          cerSecStatus: m.cerSecStatus,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
        })),
        basalBodyTempMethods: basalBodyTempData.map((m) => ({
          date: m.date,
          temp: m.temp,
          tempStatus: m.tempStatus,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
        })),
        symptothermalMethods: symptothermalData.map((m) => ({
          date: m.date,
          bleedingStatus: m.bleedingStatus,
          cerSecStatus: m.cerSecStatus,
          temp: m.temp,
          tempStatus: m.tempStatus,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
        })),
      };

      const report = {
        userId,
        period: { startDate, endDate },
        lifestyleSummary: {
          averageSleepHours: lifestyleData.length
            ? Number(
                (
                  lifestyleData.reduce(
                    (sum, d) => sum + (d.sleepHours || 0),
                    0,
                  ) / lifestyleData.length
                ).toFixed(2),
              )
            : null,
          averageStressLevel: lifestyleData.length
            ? Number(
                (
                  lifestyleData.reduce(
                    (sum, d) => sum + (d.stressLevel || 0),
                    0,
                  ) / lifestyleData.length
                ).toFixed(2),
              )
            : null,
        },
        contraceptiveUsage: contraceptiveWithNotes.map((d) => ({
          type: d.contraceptiveType,
          date: d.scheduleDate,
          notes: d.notes,
        })),
        menstrualCycles,
        symptoms: symptomsWithNotes.map((s) => ({
          type: s.symptomType,
          date: s.date,
          intensity: s.intensity,
          notes: s.notes,
        })),
        notesSummary,
        correlations: this.calculateCorrelations(
          lifestyleWithNotes,
          [
            ...firstPeriodData,
            ...standardDayData,
            ...calendarRhythmData,
            ...twoDayData,
            ...ovulationData,
            ...basalBodyTempData,
            ...symptothermalData,
          ],
          symptomsWithNotes,
        ),
        generatedAt: new Date(),
      };

      return report;
    } catch (error) {
      console.error('Error in generateHealthReport:', error);
      throw new InternalServerErrorException(error.message);
    }
  }
  */

  async getHealthReports(userId: string) {
    try {
      const lifestyleData = await this.prisma.lifestyleTracking.findMany({
        where: { userId },
        select: {
          date: true,
          sleepHours: true,
          stressLevel: true,
          notes: true,
        },
      });

      // Query all menstrual cycle-related models
      const firstPeriodData = await this.prisma.firstPeriodDate.findMany({
        where: { userId },
        select: { date: true, createdAt: true, updatedAt: true },
      });

      const standardDayData = await this.prisma.standardDayMethod.findMany({
        where: { userId },
        select: {
          firstPeriodDate: true,
          noDays: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      const calendarRhythmData = await this.prisma.calendarRythmMethod.findMany(
        {
          where: { userId },
          select: {
            firstPeriodDate: true,
            shortestNoDays: true,
            longestNoDays: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      );

      const twoDayData = await this.prisma.twoDayMethod.findMany({
        where: { userId },
        select: {
          date: true,
          cerSecStatus: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      const ovulationData = await this.prisma.ovulationMethod.findMany({
        where: { userId },
        select: {
          date: true,
          bleedingStatus: true,
          cerSecStatus: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      const basalBodyTempData = await this.prisma.basalBodyTempMethod.findMany({
        where: { userId },
        select: {
          date: true,
          temp: true,
          tempStatus: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      const symptothermalData = await this.prisma.symptothermalMethod.findMany({
        where: { userId },
        select: {
          date: true,
          bleedingStatus: true,
          cerSecStatus: true,
          temp: true,
          tempStatus: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (
        !lifestyleData.length &&
        !firstPeriodData.length &&
        !standardDayData.length &&
        !calendarRhythmData.length &&
        !twoDayData.length &&
        !ovulationData.length &&
        !basalBodyTempData.length &&
        !symptothermalData.length
      ) {
        throw new NotFoundException('No health reports found.');
      }

      // Transform notes for consistency
      const lifestyleWithNotes = lifestyleData.map((d) => ({
        ...d,
        notes: d.notes || 'No notes provided',
      }));

      // Combine menstrual cycle data
      const menstrualCycles = {
        firstPeriodDates: firstPeriodData.map((m) => ({
          date: m.date,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
        })),
        standardDayMethods: standardDayData.map((m) => ({
          firstPeriodDate: m.firstPeriodDate,
          noDays: m.noDays,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
        })),
        calendarRhythmMethods: calendarRhythmData.map((m) => ({
          firstPeriodDate: m.firstPeriodDate,
          shortestNoDays: m.shortestNoDays,
          longestNoDays: m.longestNoDays,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
        })),
        twoDayMethods: twoDayData.map((m) => ({
          date: m.date,
          cerSecStatus: m.cerSecStatus,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
        })),
        ovulationMethods: ovulationData.map((m) => ({
          date: m.date,
          bleedingStatus: m.bleedingStatus,
          cerSecStatus: m.cerSecStatus,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
        })),
        basalBodyTempMethods: basalBodyTempData.map((m) => ({
          date: m.date,
          temp: m.temp,
          tempStatus: m.tempStatus,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
        })),
        symptothermalMethods: symptothermalData.map((m) => ({
          date: m.date,
          bleedingStatus: m.bleedingStatus,
          cerSecStatus: m.cerSecStatus,
          temp: m.temp,
          tempStatus: m.tempStatus,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
        })),
      };

      return {
        userId,
        lifestyleSummary: {
          averageSleepHours: lifestyleData.length
            ? Number(
                (
                  lifestyleData.reduce(
                    (sum, d) => sum + (d.sleepHours || 0),
                    0,
                  ) / lifestyleData.length
                ).toFixed(2),
              )
            : null,
          averageStressLevel: lifestyleData.length
            ? Number(
                (
                  lifestyleData.reduce(
                    (sum, d) => sum + (d.stressLevel || 0),
                    0,
                  ) / lifestyleData.length
                ).toFixed(2),
              )
            : null,
        },
        menstrualCycles,
        notesSummary: lifestyleWithNotes.map((d) => ({
          date: d.date,
          note: d.notes,
        })),
      };
    } catch (error) {
      console.error('Error in getHealthReports:', error);
      throw new InternalServerErrorException(error.message);
    }
  }

  async getSpecificTrackingReport(
    userId: string,
    type: string,
    dto: GenerateHealthReportRequestDTO,
  ) {
    try {
      const { startDate, endDate } = dto;
      let data: any[] = [];
      let summary: any = {};

      switch (type.toLowerCase()) {
        case 'lifestyle':
          data = await this.prisma.lifestyleTracking.findMany({
            where: {
              userId,
              date: { gte: new Date(startDate), lte: new Date(endDate) },
            },
            select: {
              date: true,
              sleepHours: true,
              stressLevel: true,
              notes: true,
            },
          });
          summary = {
            averageSleepHours: data.length
              ? Number(
                  (
                    data.reduce((sum, d) => sum + (d.sleepHours || 0), 0) /
                    data.length
                  ).toFixed(2),
                )
              : null,
            averageStressLevel: data.length
              ? Number(
                  (
                    data.reduce((sum, d) => sum + (d.stressLevel || 0), 0) /
                    data.length
                  ).toFixed(2),
                )
              : null,
          };
          break;

        case 'firstperiod':
          data = await this.prisma.firstPeriodDate.findMany({
            where: {
              userId,
              date: { gte: new Date(startDate), lte: new Date(endDate) },
            },
            select: { date: true, createdAt: true, updatedAt: true },
          });
          break;

        case 'standardday':
          data = await this.prisma.standardDayMethod.findMany({
            where: {
              userId,
              firstPeriodDate: {
                gte: new Date(startDate),
                lte: new Date(endDate),
              },
            },
            select: {
              firstPeriodDate: true,
              noDays: true,
              createdAt: true,
              updatedAt: true,
            },
          });
          break;

        case 'calendarrhythm':
          data = await this.prisma.calendarRythmMethod.findMany({
            where: {
              userId,
              firstPeriodDate: {
                gte: new Date(startDate),
                lte: new Date(endDate),
              },
            },
            select: {
              firstPeriodDate: true,
              shortestNoDays: true,
              longestNoDays: true,
              createdAt: true,
              updatedAt: true,
            },
          });
          break;

        case 'twoday':
          data = await this.prisma.twoDayMethod.findMany({
            where: {
              userId,
              date: { gte: new Date(startDate), lte: new Date(endDate) },
            },
            select: {
              date: true,
              cerSecStatus: true,
              createdAt: true,
              updatedAt: true,
            },
          });
          break;

        case 'ovulation':
          data = await this.prisma.ovulationMethod.findMany({
            where: {
              userId,
              date: { gte: new Date(startDate), lte: new Date(endDate) },
            },
            select: {
              date: true,
              bleedingStatus: true,
              cerSecStatus: true,
              createdAt: true,
              updatedAt: true,
            },
          });
          break;

        case 'basalbodytemp':
          data = await this.prisma.basalBodyTempMethod.findMany({
            where: {
              userId,
              date: { gte: new Date(startDate), lte: new Date(endDate) },
            },
            select: {
              date: true,
              temp: true,
              tempStatus: true,
              createdAt: true,
              updatedAt: true,
            },
          });
          break;

        case 'symptothermal':
          data = await this.prisma.symptothermalMethod.findMany({
            where: {
              userId,
              date: { gte: new Date(startDate), lte: new Date(endDate) },
            },
            select: {
              date: true,
              bleedingStatus: true,
              cerSecStatus: true,
              temp: true,
              tempStatus: true,
              createdAt: true,
              updatedAt: true,
            },
          });
          break;

        default:
          throw new NotFoundException('Invalid tracking type specified.');
      }

      if (!data.length) {
        throw new NotFoundException(`No data found for ${type} tracking.`);
      }

      const notes = data.map((d) => ({
        date: d.date || d.firstPeriodDate,
        note: d.notes || 'No notes provided',
      }));

      return {
        userId,
        trackingType: type,
        period: { startDate, endDate },
        data,
        summary,
        notes,
        generatedAt: new Date(),
      };
    } catch (error) {
      console.error(`Error in getSpecificTrackingReport for ${type}:`, error);
      throw new InternalServerErrorException(error.message);
    }
  }

  private calculateCorrelations(
    lifestyleData: any[],
    menstrualData: any[],
    symptomsData: any[],
  ) {
    const correlations = {
      stressVsCycle:
        lifestyleData.length && menstrualData.length
          ? `Stress levels may correlate with menstrual cycle phases. Notes indicate: ${lifestyleData[0]?.notes || 'No notes'}.`
          : 'Insufficient data for stress-cycle correlation.',
      symptomsVsLifestyle:
        symptomsData.length && lifestyleData.length
          ? `Symptoms may correlate with low sleep hours. Notes indicate: No notes provided.`
          : 'Insufficient data for symptoms-lifestyle correlation.',
    };
    return correlations;
  }
}
