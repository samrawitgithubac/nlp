import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ServiceService {
  constructor(private prisma: PrismaService) {}

  async getServicesByname(name: string) {
    const services = await this.prisma.service.findMany({
      where: {
        name: {
          contains: name,
          mode: 'insensitive',
        },
      },
    });

    if (!services) {
      throw new NotFoundException('No services found');
    }
    return services;
  }

  async getAllServices() {
    const services = await this.prisma.service.findMany();
    if (!services) {
      throw new NotFoundException('No services found');
    }
    return services;
  }

  async getServiceById(id: string) {
    const service = await this.prisma.service.findUnique({
      where: { id: id },
    });
    if (!service) {
      throw new NotFoundException('Service not found');
    }
    return service;
  }

  async getServicesForprofessional(userId: string) {
    const professional = await this.prisma.medicalStaff.findUnique({
      where: { userId },
      include: { Services: true },
    });

    if (!professional.Services || professional.Services?.length === 0) {
      throw new NotFoundException('professional service not found');
    }

    return professional.Services;
  }

  async getServicesForInstitution(institutionId: string) {
    const institution = await this.prisma.institution.findUnique({
      where: { id: institutionId },
      include: { InstitutionToService: true },
    });
    if (
      !institution.InstitutionToService ||
      institution.InstitutionToService.length === 0
    ) {
      throw new NotFoundException('Institution not found');
    }
    return institution.InstitutionToService;
  }

  async addServiceForprofessional(userId: string, serviceNames: Array<string>) {
    serviceNames.forEach(async (serviceName) => {
      const service = await this.prisma.service.findUnique({
        where: { name: serviceName.trim() },
      });
      if (!service) {
        const newService = await this.prisma.service.create({
          data: { name: serviceName.trim() },
        });
      }
      await this.prisma.medicalStaff.update({
        where: { userId },
        data: {
          Services: {
            connect: { name: serviceName.trim() },
          },
        },
      });
    });
    return this.getServicesForprofessional(userId);
  }

  async addServiceForInstitution(
    institutionId: string,
    serviceNames: Array<string>,
  ) {
    serviceNames.forEach(async (serviceName) => {
      const service = await this.prisma.service.findUnique({
        where: { name: serviceName.trim() },
      });
      if (!service) {
        const newService = await this.prisma.service.create({
          data: { name: serviceName.trim() },
        });
      }
      await this.prisma.institution.update({
        where: { id: institutionId },
        data: {
          InstitutionToService: {
            create: {
              // new entry in the join table
              Service: {
                connect: { name: serviceName.trim() },
              },
            },
          },
        },
      });
    });
    return this.getServicesForInstitution(institutionId);
  }

  async removeServiceFromprofessional(
    userId: string,
    serviceIds: Array<string>,
  ) {
    const notFoundServices = [];
    for (const serviceId of serviceIds) {
      const service = await this.prisma.service.findUnique({
        where: { id: serviceId },
      });
      if (!service) {
        notFoundServices.push(serviceId);
      }
    }
    if (notFoundServices.length > 0) {
      throw new NotFoundException(
        `Services not found: ${notFoundServices.join(', ')}`,
      );
    }
    serviceIds.forEach(async (serviceId) => {
      await this.prisma.medicalStaff.update({
        where: { userId },
        data: {
          Services: {
            disconnect: { id: serviceId },
          },
        },
      });
    });
    return this.getServicesForprofessional(userId);
  }

  async removeServiceFromInstitution(
    institutionId: string,
    serviceIds: Array<string>,
  ) {
    const notFoundServices = [];
    for (const serviceId of serviceIds) {
      const service = await this.prisma.service.findUnique({
        where: { id: serviceId },
      });
      if (!service) {
        notFoundServices.push(serviceId);
      }
    }
    if (notFoundServices.length > 0) {
      throw new NotFoundException(
        `Services not found: ${notFoundServices.join(', ')}`,
      );
    }
    serviceIds.forEach(async (serviceId) => {
      await this.prisma.institution.update({
        where: { id: institutionId },
        data: {
          InstitutionToService: {
            delete: {
              A_B: {
                // composite key identifier (fieldA_fieldB)
                A: institutionId,
                B: serviceId,
              },
            },
          },
        },
      });
    });
    return this.getServicesForInstitution(institutionId);
  }

  async createService(name: string) {
    const existingService = await this.prisma.service.findUnique({
      where: { name },
    });
    if (existingService) {
      throw new ConflictException('Service already exists');
    }
    const service = await this.prisma.service.create({
      data: { name },
    });
    return service;
  }

  async updateService(id: string, name: string) {
    const service = await this.prisma.service.findUnique({
      where: { id },
    });
    if (!service) {
      throw new NotFoundException('Service not found');
    }

    const existingService = await this.prisma.service.findUnique({
      where: { name },
    });
    if (existingService && existingService.id !== id) {
      throw new ConflictException('Service name already in use');
    }

    const updatedService = await this.prisma.service.update({
      where: { id },
      data: { name },
    });
    return updatedService;
  }

  async deleteService(id: string) {
    const service = await this.prisma.service.findUnique({
      where: { id },
    });
    if (!service) {
      throw new NotFoundException('Service not found');
    }
    await this.prisma.service.delete({
      where: { id },
    });
    return { message: 'Service deleted successfully' };
  }
}
