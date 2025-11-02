import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  CreateMethodRequestDTO,
  UpdateMethodRequestDTO,
  CreateTopicRequestDTO,
  UpdateTopicRequestDTO,
  CreateSubtopicRequestDTO,
  UpdateSubtopicRequestDTO,
} from './dto';

@Injectable()
export class FertilityTrackingMethodService {
  constructor(private prisma: PrismaService) {}

  async getAllMethods() {
    try {
      const methods = await this.prisma.fertilityTrackingMethod.findMany({
        include: {
          topics: {
            include: {
              paragraphs: { orderBy: { order: 'asc' } },
              subtopics: {
                include: {
                  paragraphs: { orderBy: { order: 'asc' } },
                },
              },
            },
            orderBy: { topicId: 'asc' },
          },
        },
      });
      if (!methods.length)
        throw new NotFoundException('No fertility tracking methods found.');
      return methods;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getMethodById(methodId: number) {
    try {
      const method = await this.prisma.fertilityTrackingMethod.findUnique({
        where: { methodId },
        include: {
          topics: {
            include: {
              paragraphs: { orderBy: { order: 'asc' } },
              subtopics: {
                include: {
                  paragraphs: { orderBy: { order: 'asc' } },
                },
              },
            },
            orderBy: { topicId: 'asc' },
          },
        },
      });
      if (!method)
        throw new NotFoundException('Fertility tracking method not found.');
      return method;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async createMethod(dto: CreateMethodRequestDTO) {
    try {
      const existing = await this.prisma.fertilityTrackingMethod.findFirst({
        where: { name: dto.name },
      });
      if (existing)
        throw new ForbiddenException(
          'Fertility tracking method already exists.',
        );

      const methodData = {
        name: dto.name,
        description: dto.description,
        topics: {
          create:
            dto.topics?.map((topic, index) => ({
              title: topic.title,
              paragraphs: {
                create:
                  topic.paragraphs?.map((content, order) => ({
                    content,
                    order,
                  })) || [],
              },
              subtopics: {
                create:
                  topic.subtopics?.map((subtopic) => ({
                    title: subtopic.title,
                    subtopicParagraphs: {
                      create:
                        subtopic.paragraphs?.map((content, order) => ({
                          content,
                          order,
                        })) || [],
                    },
                  })) || [],
              },
            })) || [],
        },
      };

      return await this.prisma.fertilityTrackingMethod.create({
        data: methodData,
        include: {
          topics: {
            include: {
              paragraphs: true,
              subtopics: {
                include: {
                  paragraphs: true,
                },
              },
            },
          },
        },
      });
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateMethod(methodId: number, dto: UpdateMethodRequestDTO) {
    try {
      const existing = await this.prisma.fertilityTrackingMethod.findUnique({
        where: { methodId },
      });
      if (!existing)
        throw new NotFoundException('Fertility tracking method not found.');

      const methodData = {
        name: dto.name || existing.name,
        description: dto.description || existing.description,
        topics: dto.topics
          ? {
              deleteMany: {},
              create: dto.topics.map((topic) => ({
                title: topic.title,
                paragraphs: {
                  create:
                    topic.paragraphs?.map((content, order) => ({
                      content,
                      order,
                    })) || [],
                },
                subtopics: {
                  create:
                    topic.subtopics?.map((subtopic) => ({
                      title: subtopic.title,
                      subtopicParagraphs: {
                        create:
                          subtopic.paragraphs?.map((content, order) => ({
                            content,
                            order,
                          })) || [],
                      },
                    })) || [],
                },
              })),
            }
          : undefined,
      };

      return await this.prisma.fertilityTrackingMethod.update({
        where: { methodId },
        data: methodData,
        include: {
          topics: {
            include: {
              paragraphs: true,
              subtopics: {
                include: {
                  paragraphs: true,
                },
              },
            },
          },
        },
      });
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async deleteMethod(methodId: number) {
    try {
      const existing = await this.prisma.fertilityTrackingMethod.findUnique({
        where: { methodId },
      });
      if (!existing)
        throw new NotFoundException('Fertility tracking method not found.');
      return await this.prisma.fertilityTrackingMethod.delete({
        where: { methodId },
      });
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async createTopic(methodId: number, dto: CreateTopicRequestDTO) {
    try {
      const method = await this.prisma.fertilityTrackingMethod.findUnique({
        where: { methodId },
      });
      if (!method)
        throw new NotFoundException('Fertility tracking method not found.');
      const existing = await this.prisma.topic.findFirst({
        where: { methodId, title: dto.title },
      });
      if (existing)
        throw new ForbiddenException('Topic already exists for this method.');

      return await this.prisma.topic.create({
        data: {
          methodId,
          title: dto.title,
          paragraphs: {
            create:
              dto.paragraphs?.map((content, order) => ({
                content,
                order,
              })) || [],
          },
          subtopics: {
            create:
              dto.subtopics?.map((subtopic) => ({
                title: subtopic.title,
                subtopicParagraphs: {
                  create:
                    subtopic.paragraphs?.map((content, order) => ({
                      content,
                      order,
                    })) || [],
                },
              })) || [],
          },
        },
        include: {
          paragraphs: true,
          subtopics: {
            include: {
              paragraphs: true,
            },
          },
        },
      });
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateTopic(
    methodId: number,
    topicId: number,
    dto: UpdateTopicRequestDTO,
  ) {
    try {
      const topic = await this.prisma.topic.findFirst({
        where: { topicId, methodId },
      });
      if (!topic)
        throw new NotFoundException('Topic not found for this method.');

      const topicData = {
        title: dto.title || topic.title,
        paragraphs: dto.paragraphs
          ? {
              deleteMany: {},
              create: dto.paragraphs.map((content, order) => ({
                content,
                order,
              })),
            }
          : undefined,
        subtopics: dto.subtopics
          ? {
              deleteMany: {},
              create: dto.subtopics.map((subtopic) => ({
                title: subtopic.title,
                subtopicParagraphs: {
                  create:
                    subtopic.paragraphs?.map((content, order) => ({
                      content,
                      order,
                    })) || [],
                },
              })),
            }
          : undefined,
      };

      return await this.prisma.topic.update({
        where: { topicId },
        data: topicData,
        include: {
          paragraphs: true,
          subtopics: {
            include: {
              paragraphs: true,
            },
          },
        },
      });
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async deleteTopic(methodId: number, topicId: number) {
    try {
      const topic = await this.prisma.topic.findFirst({
        where: { topicId, methodId },
      });
      if (!topic)
        throw new NotFoundException('Topic not found for this method.');
      return await this.prisma.topic.delete({
        where: { topicId },
      });
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async createSubtopic(
    methodId: number,
    topicId: number,
    dto: CreateSubtopicRequestDTO,
  ) {
    try {
      const topic = await this.prisma.topic.findFirst({
        where: { topicId, methodId },
      });
      if (!topic)
        throw new NotFoundException('Topic not found for this method.');
      const existing = await this.prisma.subtopic.findFirst({
        where: { topicId, title: dto.title },
      });
      if (existing)
        throw new ForbiddenException('Subtopic already exists for this topic.');

      return await this.prisma.subtopic.create({
        data: {
          topicId,
          title: dto.title,
          paragraphs: {
            create:
              dto.paragraphs?.map((content, order) => ({
                content,
                order,
              })) || [],
          },
        },
        include: {
          paragraphs: true,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateSubtopic(
    methodId: number,
    topicId: number,
    subtopicId: number,
    dto: UpdateSubtopicRequestDTO,
  ) {
    try {
      const subtopic = await this.prisma.subtopic.findFirst({
        where: { subtopicId, topic: { topicId, methodId } },
      });
      if (!subtopic)
        throw new NotFoundException(
          'Subtopic not found for this topic and method.',
        );

      const subtopicData = {
        title: dto.title || subtopic.title,
        subtopicParagraphs: dto.paragraphs
          ? {
              deleteMany: {},
              create: dto.paragraphs.map((content, order) => ({
                content,
                order,
              })),
            }
          : undefined,
      };

      return await this.prisma.subtopic.update({
        where: { subtopicId },
        data: subtopicData,
        include: {
          paragraphs: true,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async deleteSubtopic(methodId: number, topicId: number, subtopicId: number) {
    try {
      const subtopic = await this.prisma.subtopic.findFirst({
        where: { subtopicId, topic: { topicId, methodId } },
      });
      if (!subtopic)
        throw new NotFoundException(
          'Subtopic not found for this topic and method.',
        );
      return await this.prisma.subtopic.delete({
        where: { subtopicId },
      });
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
}
