import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePregnancyDto, PregnancyDurationDto, UpdatePregnancyDto } from './dto/pregnancy.dto';
import { CreatePregnancySymptomDto, UpdatePregnancySymptomDto } from './dto/create-pregnancy-symptom.dto';
import { CreateLogPregnancySymptomDto, CreatePregnacySymsDto, UpdateLogPregnancySymptomDto, UpdatePregnacySymsDto } from './dto/log-pregnancy-symptom.dto';

@Injectable()
export class PregnancyService {
  constructor(private prisma: PrismaService) { }

  /**
   * Retrieves all pregnancy trimesters.
   * @returns An array of pregnancy trimesters.
   * @throws NotFoundException if no pregnancy trimesters are found.
   * @throws InternalServerErrorException if an error occurs during the retrieval.
   */
  async getPregnancyTrimesters() {
    try {
      const trimesters = await this.prisma.pregnancyTrimester.findMany({})
      if (!trimesters || trimesters.length == 0) {
        return new NotFoundException('No pregnancy trimesters found');
      }
      return trimesters;
    } catch (error) {
      throw new InternalServerErrorException(`Error fetching pregnancy trimester: ${error.message}`);
    }
  }

  /**
   * Retrieves all pregnancy symptoms for a given user.
   * @param userId - The ID of the user whose pregnancy symptoms are to be fetched.
   * @returns An array of pregnancy symptoms associated with the user.
   */
  async getPregnancySymptoms() {
    try {
      const pregnancySymtoms = await this.prisma.pregnancyTrimester.findMany({
        include: {
          PregnancySymptom: true, // Include the pregnancy symptoms associated with the trimester
        },
      })

      if (!pregnancySymtoms || pregnancySymtoms.length === 0) {
        return new NotFoundException('No pregnancy symptoms found');
      }

      return pregnancySymtoms;
    } catch (error) {
      throw new InternalServerErrorException(`Error fetching pregnancy symptoms: ${error.message}`);
    }
  }

  /**
   * Retrieves all pregnancy symptoms for a given trimester.
   * @param trimesterId - The ID of the trimester for which symptoms are to be fetched.
   * @returns An array of pregnancy symptoms associated with the specified trimester.
   */
  async getSymptomsByTrimester(trimesterId: string) {
    try {
      const symptoms = await this.prisma.pregnancySymptom.findMany({
        where: { trimesterId },
      });
      if (!symptoms || symptoms.length === 0) {
        return new NotFoundException(`No pregnancy symptoms found for trimester with ID: ${trimesterId}`);
      }
      return symptoms;
    } catch (error) {
      throw new InternalServerErrorException(`Error fetching pregnancy symptoms for trimester: ${error.message}`);
    }
  }

  /**
   * Creates a new pregnancy symptom.
   * @param dto - The data transfer object containing the symptom details.
   * @returns The created pregnancy symptom.
   */
  async createPregnancySymptom(dto: CreatePregnancySymptomDto) {
    try {
      // Ensure the trimester exists before creating the symptom
      const trimester = await this.prisma.pregnancyTrimester.findUnique({
        where: { id: dto.trimesterId },
      });
      if (!trimester) {
        return new NotFoundException(`Trimester not found with ID: ${dto.trimesterId}`);
      }

      return this.prisma.pregnancySymptom.create({
        data: {
          name: dto.name,
          trimester: { connect: { id: dto.trimesterId } },
        },
      })
    } catch (error) {
      throw new InternalServerErrorException(`Error creating pregnancy symptom: ${error.message}`);
    }
  }

  async updatePregnancySymptom(symptomId: string, dto: UpdatePregnancySymptomDto) {
    try {
      // Ensure the symptom exists before updating
      const symptom = await this.prisma.pregnancySymptom.findUnique({
        where: { id: symptomId },
      });
      if (!symptom) {
        return new NotFoundException(`Symptom not found with ID: ${symptomId}`);
      }

      // Ensure the trimester exists before creating the symptom
      if (dto.trimesterId) {
        const trimester = await this.prisma.pregnancyTrimester.findUnique({
          where: { id: dto.trimesterId },
        });
        if (!trimester) {
          return new NotFoundException(`Trimester not found with ID: ${dto.trimesterId}`);
        }
      }

      return this.prisma.pregnancySymptom.update({
        where: { id: symptomId },
        data: {
          name: dto.name,
          trimesterId: dto.trimesterId,
        },
      });

    } catch (error) {
      throw new InternalServerErrorException(`Error updating pregnancy symptom: ${error.message}`);
    }
  }

  /**
   * Deletes a pregnancy symptom by its ID.
   * @param symptomId - The ID of the pregnancy symptom to be deleted.
   * @returns The deleted pregnancy symptom or an error if not found.
   */
  async deletePregnancySymptom(symptomId: string) {
    try {
      // Ensure the symptom exists before deleting
      const symptom = await this.prisma.pregnancySymptom.findUnique({
        where: { id: symptomId },
      });
      if (!symptom) {
        return new NotFoundException(`Symptom not found with ID: ${symptomId}`);
      }

      return this.prisma.pregnancySymptom.delete({
        where: { id: symptomId },
      });
    } catch (error) {
      throw new InternalServerErrorException(`Error deleting pregnancy symptom: ${error.message}`);
    }
  }

  /**
   * Retrieves the pregnancy details for a given user ID.
   * @param userId - The ID of the user whose pregnancy details are to be fetched.
   * @returns The pregnancy details or an error if not found.
   */
  async getPregnancyByUserId(userId: string) {
    try {
      const pregnancy = await this.prisma.pregnancy.findMany({
        where: { userId },
      });

      if (!pregnancy || pregnancy.length === 0) {
        return new NotFoundException(`No pregnancy found for user with ID: ${userId}`);
      }

      return pregnancy;
    } catch (error) {
      throw new InternalServerErrorException(`Error fetching pregnancy for user: ${error.message}`);
    }
  }

  /**
   * Retrieves a pregnancy by its ID.
   * @param pregnancyId - The ID of the pregnancy to be fetched.
   * @returns The pregnancy details or an error if not found.
   */
  async getPregnancyById(userId: string, pregnancyId: string) {
    try {
      const pregnancy = await this.prisma.pregnancy.findFirst({
        where: {
          id: pregnancyId,
          userId: userId
        },
      });
      if (!pregnancy) {
        return new NotFoundException(`Pregnancy not found with ID: ${pregnancyId}`);
      }
      return pregnancy;
    } catch (error) {
      throw new InternalServerErrorException(`Error fetching pregnancy by ID: ${error.message}`);
    }
  }


  /**
   * Adds months and days to a given date.
   * @param date - The original date.
   * @param months - The number of months to add.
   * @param days - The number of days to add.
   * @returns A new Date object with the added months and days.
   */
  addMonthsAndDays(date: Date, months: number, days: number): Date {
    const newDate = new Date(date); // Clone the original date
    newDate.setMonth(newDate.getMonth() + months); // Add months
    newDate.setDate(newDate.getDate() + days); // Add days
    return newDate;
  }

  /**
   * Calculates the gestational age in weeks based on the last menstrual period date and the current date.
   * @param lnmpDate - The date of the last menstrual period.
   * @param currentDate - The current date (optional, defaults to today's date).
   * @returns An object containing the gestational age in weeks.
   * @throws InternalServerErrorException if an error occurs during the calculation.
   * */
  async calculateGestationalAgeWeeks(userId: string, pregnancyId: string ) {
    try {
       const pregnancy = await this.prisma.pregnancy.findFirst({
        where: {
          id: pregnancyId,
          userId: userId
        },
      });
      if (!pregnancy) {
        return new NotFoundException(`Pregnancy not found with ID: ${pregnancyId}`);
      }
      const currentDate = new Date();
      // calculate the GAW and EDD
      const gestationalAgeInweaks = Math.floor((currentDate.getTime() - new Date(pregnancy.lnmpDate).getTime()) / (1000 * 60 * 60 * 24 * 7));
      // const estimatedDeliveryDate = this.addMonthsAndDays(lastMenstrualPeriod, 9, 7);
      return { gestationalAgeInweaks };
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  /**
   * Creates a new pregnancy record for a user.
   * @param userId - The ID of the user for whom the pregnancy is being created.
   * @param dto - The data transfer object containing pregnancy details.
   * @returns The created pregnancy record.
   * @throws InternalServerErrorException if an error occurs during creation.
   */
  async createPregnancy(userId: string, dto: CreatePregnancyDto) {
    try {
      return this.prisma.pregnancy.create({
        data: {
          lnmpDate: new Date(dto.lnmpDate),
          edd: dto.edd ? new Date(dto.edd) : this.addMonthsAndDays(new Date(dto.lnmpDate), 9, 7),
          ultrasoundOverride: dto.ultrasoundOverride
            ? new Date(dto.ultrasoundOverride)
            : undefined,
          userId: userId,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException(`Error creating pregnancy: ${error.message}`);
    }
  }

  async createPregnacyBasedOnDuration(userId: string, dto: PregnancyDurationDto) {
    try {
      const currentDate = new Date();
      const lnmpDate = new Date(currentDate);
      lnmpDate.setDate(lnmpDate.getDate() - (((dto.noWeeks?? 0) * 7) + (dto.noDays?? 0)));
      return this.prisma.pregnancy.create({
        data: {
          lnmpDate: lnmpDate,
          edd: this.addMonthsAndDays(lnmpDate, 9, 7),
          userId: userId,
        },
      }
      );
    } catch (error) {
      throw new InternalServerErrorException(`Error creating pregnancy: ${error.message}`);
    }
  }


  /**
   * Updates an existing pregnancy record for a user.
   * @param userId - The ID of the user whose pregnancy is being updated.
   * @param pregnancyId - The ID of the pregnancy to be updated.
   * @param dto - The data transfer object containing updated pregnancy details.
   * @returns The updated pregnancy record.
   * @throws NotFoundException if the pregnancy does not exist for the user.
   * @throws InternalServerErrorException if an error occurs during update.
   */
  async updatePregnancy(userId: string, pregnancyId: string, dto: UpdatePregnancyDto) {
    try {
      // Ensure the pregnancy exists for the user
      const pregnancy = await this.prisma.pregnancy.findFirst({
        where: {
          id: pregnancyId,
          userId: userId,
        },
      });

      if (!pregnancy) {
        return new NotFoundException(`Pregnancy not found for the user with the provided ID: ${pregnancyId}`);
      }

      return this.prisma.pregnancy.update({
        where: { id: pregnancyId },
        data: {
          lnmpDate: dto.lnmpDate ? new Date(dto.lnmpDate) : undefined,
          edd: dto.edd ? new Date(dto.edd) : dto.lnmpDate ? this.addMonthsAndDays(new Date(dto.lnmpDate), 9, 7) : undefined,
          ultrasoundOverride: dto.ultrasoundOverride
            ? new Date(dto.ultrasoundOverride)
            : undefined,
        },
      });
    }
    catch (error) {
      throw new InternalServerErrorException(`Error updating pregnancy: ${error.message}`);
    }
  }

  /**
   * Deletes a pregnancy record for a user.
   * @param userId - The ID of the user whose pregnancy is being deleted.
   * @param pregnancyId - The ID of the pregnancy to be deleted.
   * @returns The deleted pregnancy record.
   * @throws NotFoundException if the pregnancy does not exist for the user.
   * @throws InternalServerErrorException if an error occurs during deletion.
   */
  async deletePregnancy(userId: string, pregnancyId: string) {
    try {
      // Ensure the pregnancy exists for the user
      const pregnancy = await this.prisma.pregnancy.findFirst({
        where: {
          id: pregnancyId,
          userId: userId,
        },
      });

      if (!pregnancy) {
        return new NotFoundException(`Pregnancy not found for the user with the provided ID: ${pregnancyId}`);
      }

      return this.prisma.pregnancy.delete({
        where: { id: pregnancyId },
      });
    }
    catch (error) {
      throw new InternalServerErrorException(`Error deleting pregnancy: ${error.message}`);
    }
  }

  /**
   * Retrieves pregnancy symptom logs for a given pregnancy ID.
   * @param pregnancyId - The ID of the pregnancy for which symptom logs are to be fetched.
   * @returns An array of pregnancy symptom logs or an error if not found.
   */
  async getPregnancySymptomLogsByPregnancyId(userId: string, pregnancyId: string) {
    try {
      // Ensure the pregnancy exists
      const pregnancy = await this.prisma.pregnancy.findFirst({
        where: {
          id: pregnancyId,
          userId: userId
        },
      });
      if (!pregnancy) {
        return new NotFoundException(`Pregnancy not found with ID: ${pregnancyId}`);
      }

      const pregnancySymptomLogs = await this.prisma.pregnancySymptomLogDate.findMany({
        where: {
          pregnancyId: pregnancyId,
          pregnancy: {
            userId: userId,
          }
        },
      });

      if (!pregnancySymptomLogs || pregnancySymptomLogs.length === 0) {
        return new NotFoundException(`No pregnancy symptom logs found for the pregnancy with ID: ${pregnancyId}`);
      }

      return pregnancySymptomLogs;
    } catch (error) {
      throw new InternalServerErrorException(`Error fetching pregnancy symptom logs: ${error.message}`);
    }
  }

  /**
   * Retrieves a pregnancy symptom log by its ID.
   * @param userId - The ID of the user whose pregnancy symptom log is to be fetched.
   * @param logId - The ID of the pregnancy symptom log to be fetched.
   * @returns The pregnancy symptom log or an error if not found.
   */
  async getPregnancySymptomLogById(userId: string, logId: string) {
    try {

      const pregnancySymptomLog = await this.prisma.pregnancySymptomLogDate.findFirst({
        where: {
          id: logId,
          pregnancy: {
            userId: userId,
          },
        },
        include: {
          symptoms: true
        },
      });

      if (!pregnancySymptomLog) {
        return new NotFoundException(`Pregnancy symptom log not found with ID: ${logId}`);
      }

      return pregnancySymptomLog;
    } catch (error) {
      throw new InternalServerErrorException(`Error fetching pregnancy symptom log by ID: ${error.message}`);
    }
  }

  /**
   * Retrieves a pregnancy symptom log by its logged date.
   * @param userId - The ID of the user whose pregnancy symptom log is to be fetched.
   * @param loggedDate - The date when the symptoms were logged.
   * @returns The pregnancy symptom log or an error if not found.
   */
  async getPregnancySymptomLogsByDate(userId: string, loggedDate: Date) {
    try {
      // transform the date to 00:00:000Z time
      const date = new Date(loggedDate);
      // Set time to 00:00:00 UTC
      date.setUTCHours(0, 0, 0, 0);

      const pregnancySymptomLog = await this.prisma.pregnancySymptomLogDate.findFirst({
        where: {
          loggedDate: date,
          pregnancy: {
            userId: userId,
          },
        },
        include: {
          symptoms: true
        },
      });

      if (!pregnancySymptomLog) {
        return new NotFoundException(`Pregnancy symptom log not found with date: ${loggedDate}`);
      }

      return pregnancySymptomLog;
    } catch (error) {
      throw new InternalServerErrorException(`Error fetching pregnancy symptom log by date: ${error.message}`);
    }
  }

  /**
   * Creates a new pregnancy symptom log for a user.
   * @param userId - The ID of the user for whom the pregnancy symptom log is being created.
   * @param dto - The data transfer object containing pregnancy symptom log details.
   * @returns The created pregnancy symptom log.
   * @throws NotFoundException if the pregnancy or symptoms do not exist.
   * @throws InternalServerErrorException if an error occurs during creation.
   */
  async createPregnancySymptomLog(userId: string, dto: CreatePregnacySymsDto) {
    // Ensure the pregnancy exists for the user
    const pregnancy = await this.prisma.pregnancy.findFirst({
      where: {
        id: dto.pregnancyId,
        userId: userId,
      },
    });

    if (!pregnancy) {
      return new NotFoundException(`Pregnancy not found for the user with the provided ID: ${dto.pregnancyId}`);
    }

    // Ensure there is not any data with the specified logged date
    const existingLog = await this.prisma.pregnancySymptomLogDate.findFirst({
      where: {
        pregnancyId: dto.pregnancyId,
        loggedDate: new Date(dto.loggedDate),
      },
    });

    if (existingLog) {
      return new ConflictException(`Pregnancy symptom log already exists for the specified date: ${dto.loggedDate}`);
    }

    // Ensure the symptom exists
    if (dto.symptoms) {
      const missingSymptomIds: string[] = [];
      for (const symptom of dto.symptoms) {
        const preSym = await this.prisma.pregnancySymptom.findUnique({
          where: { id: symptom.symptomId }
        });
        if (!preSym) {
          missingSymptomIds.push(symptom.symptomId);
        }
      }

      if (missingSymptomIds.length > 0) {
        return new NotFoundException(`Symptom not found with ID: ${missingSymptomIds.join(', ')}`);
      }
    }

    // Create the pregnancy symptom log
    return this.prisma.pregnancySymptomLogDate.create({
      data: {
        pregnancyId: dto.pregnancyId,
        loggedDate: new Date(dto.loggedDate),
        note: dto.note,
        symptoms: {
          create: dto.symptoms?.map(symptom => ({
            symptomId: symptom.symptomId,
            severity: symptom.severity,
          })) || [],
        },
      },
      include: {
        symptoms: true,
      },
    });
  }

  /**
   * Updates an existing pregnancy symptom log for a user.
   * @param userId - The ID of the user whose pregnancy symptom log is being updated.
   * @param logId - The ID of the pregnancy symptom log to be updated.
   * @param dto - The data transfer object containing updated pregnancy symptom log details.
   * @returns The updated pregnancy symptom log.
   * @throws NotFoundException if the pregnancy symptom log does not exist for the user.
   * @throws InternalServerErrorException if an error occurs during update.
   */
  async updatePregnancySymptomLog(userId: string, logId: string, dto: UpdatePregnacySymsDto) {
    try {
      // Ensure the pregnancy symptom log exists
      const pregnancySymptomLog = await this.prisma.pregnancySymptomLogDate.findFirst({
        where: {
          id: logId,
          pregnancy: { userId: userId }
        },
      });

      if (!pregnancySymptomLog) {
        return new NotFoundException(`Pregnancy symptom log not found with ID: ${logId}`);
      }

      // If the logged date is changed and a log already exists for that date, throw an error
      const existingLog = await this.prisma.pregnancySymptomLogDate.findFirst({
        where: {
          pregnancyId: dto.pregnancyId,
          loggedDate: new Date(dto.loggedDate),
        },
      });

      if (dto.loggedDate && existingLog && existingLog.id !== logId) {
        return new ConflictException(`Pregnancy symptom log already exists for the specified date: ${dto.loggedDate}`);
      }

      // Ensure the symptom exists
      if (dto.symptoms) {
        const missingSymptomIds: string[] = [];
        for (const symptom of dto.symptoms) {
          const preSym = await this.prisma.pregnancySymptom.findUnique({
            where: { id: symptom.symptomId }
          });
          if (!preSym) {
            missingSymptomIds.push(symptom.symptomId);
          }
        }

        if (missingSymptomIds.length > 0) {
          return new NotFoundException(`Symptom not found with ID: ${missingSymptomIds.join(', ')}`);
        }
      }

      // Update the pregnancy symptom log
      return this.prisma.pregnancySymptomLogDate.update({
        where: { id: logId },
        data: {
          loggedDate: dto.loggedDate ? new Date(dto.loggedDate) : pregnancySymptomLog.loggedDate,
          note: dto.note,
          symptoms: {
            upsert: dto.symptoms?.map(symptom => ({
              where: {
                symptomId_loggedDateId: {
                  symptomId: symptom.symptomId,
                  loggedDateId: logId
                }
              },
              create: {
                symptomId: symptom.symptomId,
                severity: symptom.severity,
              },
              update: {
                severity: symptom.severity,
              }
            })) || [],
          },
        },
        include: {
          symptoms: true,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException(`Error updating pregnancy symptom log: ${error.message}`);
    }
  }

  /**
   * Deletes a pregnancy symptom log for a user.
   * @param userId - The ID of the user whose pregnancy symptom log is being deleted.
   * @param logId - The ID of the pregnancy symptom log to be deleted.
   * @returns The deleted pregnancy symptom log.
   * @throws NotFoundException if the pregnancy symptom log does not exist for the user.
   * @throws InternalServerErrorException if an error occurs during deletion.
   */
  async deletePregnancySymptomLog(userId: string, logId: string) {
    try {
      // Ensure the pregnancy symptom log exists
      const pregnancySymptomLog = await this.prisma.pregnancySymptomLogDate.findFirst({
        where: {
          id: logId,
          pregnancy: { userId: userId }
        },
      });

      if (!pregnancySymptomLog) {
        return new NotFoundException(`Pregnancy symptom log not found with ID: ${logId}`);
      }

      return this.prisma.pregnancySymptomLogDate.delete({
        where: { id: logId },
        include: {
          symptoms: true,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException(`Error deleting pregnancy symptom log: ${error.message}`);
    }
  }

  /**
   * Retrieves a pregnancy symptom observation by its ID.
   * @param userId - The ID of the user whose pregnancy symptom observation is to be fetched.
   * @param obsId - The ID of the pregnancy symptom observation to be fetched.
   * @returns The pregnancy symptom observation or an error if not found.
   */
  async getPregnancySymptomObservationById(userId: string, obsId: string) {
    try {
      const pregnancySymptomObservation = await this.prisma.pregnancySymptomObservation.findFirst({
        where: {
          id: obsId,
          loggedDate: {
            pregnancy: {
              userId: userId
            }
          }
        },
        include: {
          symptom: true
        },
      });

      if (!pregnancySymptomObservation) {
        return new NotFoundException(`Pregnancy symptom observation not found with ID: ${obsId}`);
      }
      return pregnancySymptomObservation;

    } catch (error) {
      throw new InternalServerErrorException(`Error fetching pregnancy symptom observation by ID: ${error.message}`);
    }
  }

  /**
   * Creates a new pregnancy symptom observation for a user.
   * @param userId - The ID of the user for whom the pregnancy symptom observation is being created.
   * @param logId - The ID of the pregnancy symptom log to which the observation belongs.
   * @param dto - The data transfer object containing pregnancy symptom observation details.
   * @returns The created pregnancy symptom observation.
   * @throws NotFoundException if the pregnancy symptom or log does not exist.
   * @throws InternalServerErrorException if an error occurs during creation.
   */
  async createPregnancySymptomObservation(userId: string, logId: string, dto: CreateLogPregnancySymptomDto) {
    try {
      // Ensure the pregnancy symptom log exists
      const pregnancySymptomLog = await this.prisma.pregnancySymptomLogDate.findFirst({
        where: {
          id: logId,
          pregnancy: { userId: userId }
        },
      });

      if (!pregnancySymptomLog) {
        return new NotFoundException(`Pregnancy symptom log not found with ID: ${logId}`);
      }

      // Ensure Pregnancy symptom exists with the specified symptomId
      const pregnanctSymptom = await this.prisma.pregnancySymptom.findUnique({
        where: {
          id: dto.symptomId
        }
      });
      if (!pregnanctSymptom) {
        return new NotFoundException(`Pregnancy symptom not found with ID: ${dto.symptomId}`);
      }

      // Create the pregnancy symptom observation
      return this.prisma.pregnancySymptomObservation.upsert({
        where: {
          symptomId_loggedDateId: {
            symptomId: dto.symptomId,
            loggedDateId: logId
          }
        },
        update: {
          severity: dto.severity,
        },
        create: {
          symptomId: dto.symptomId,
          loggedDateId: logId,
          severity: dto.severity,
        },
        include: {
          symptom: true,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException(`Error creating pregnancy symptom observation: ${error.message}`);
    }
  }

  /**
   * Updates an existing pregnancy symptom observation for a user.
   * @param userId - The ID of the user whose pregnancy symptom observation is being updated.
   * @param obsId - The ID of the pregnancy symptom observation to be updated.
   * @param dto - The data transfer object containing updated pregnancy symptom observation details.
   * @returns The updated pregnancy symptom observation.
   * @throws NotFoundException if the pregnancy symptom observation does not exist for the user.
   * @throws InternalServerErrorException if an error occurs during update.
   */
  async updatePregnancySymptomObservation(userId: string, obsId: string, dto: UpdateLogPregnancySymptomDto) {
    try {
      // Ensure the pregnancy symptom observation exists
      const pregnancySymptomObservation = await this.prisma.pregnancySymptomObservation.findFirst({
        where: {
          id: obsId,
          loggedDate: {
            pregnancy: {
              userId: userId
            }
          }
        },
      });

      if (!pregnancySymptomObservation) {
        return new NotFoundException(`Pregnancy symptom observation not found with ID: ${obsId}`);
      }

      if (dto.symptomId) {
        // Ensure Pregnancy symptom exists with the specified symptomId
        const pregnanctSymptom = await this.prisma.pregnancySymptom.findUnique({
          where: {
            id: dto.symptomId
          }
        });
        if (!pregnanctSymptom) {
          return new NotFoundException(`Pregnancy symptom not found with ID: ${dto.symptomId}`);
        }
        // Check if there is already an observation for the specified symptomId and loggedDateId to avoid duplicates
        // This is to ensure that the same symptom is not logged multiple times for the same date
        const existingObservation = await this.prisma.pregnancySymptomObservation.findUnique({
          where: {
            symptomId_loggedDateId: {
              symptomId: dto.symptomId,
              loggedDateId: pregnancySymptomObservation.loggedDateId
            }
          },
        })
        if (existingObservation && existingObservation.id !== obsId) {
          return new ConflictException(`Pregnancy symptom observation already exists for the specified symptom: ${dto.symptomId}`);
        }
      }


      // Update the pregnancy symptom observation
      return this.prisma.pregnancySymptomObservation.update({
        where: {
          id: obsId
        },
        data: {
          symptomId: dto.symptomId,
          severity: dto.severity,
        },
        include: {
          symptom: true
          },
      });
    } catch (error) {
      throw new InternalServerErrorException(`Error updating pregnancy symptom observation: ${error.message}`);
    }
  }

  /**
   * Deletes a pregnancy symptom observation by its ID.
   * @param userId - The ID of the user whose pregnancy symptom observation is to be deleted.
   * @param obsId - The ID of the pregnancy symptom observation to be deleted.
   * @returns The deleted pregnancy symptom observation or an error if not found.
   */
  async deletePregnancySymptomObservation(userId: string, obsId: string) {
    try {
      // Ensure the pregnancy symptom observation exists
      const pregnancySymptomObservation = await this.prisma.pregnancySymptomObservation.findFirst({
        where: {
          id: obsId,
          loggedDate: {
            pregnancy: {
              userId: userId
            }
          }
        },
      });

      if (!pregnancySymptomObservation) {
        return new NotFoundException(`Pregnancy symptom observation not found with ID: ${obsId}`);
      }

      return this.prisma.pregnancySymptomObservation.delete({
        where: { id: obsId },
        include: {
          symptom: true,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException(`Error deleting pregnancy symptom observation: ${error.message}`);
    }
  }
}
