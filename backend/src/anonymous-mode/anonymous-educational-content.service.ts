import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from './dto/anonymous.dto';

@Injectable()
export class AnonymousEducationalContentService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get all educational main categories (read-only for anonymous users)
   */
  async getAllEduMainCategories(limit: number = 15, cursor?: string) {
    try {
      const mainCategories = await this.prisma.eduMainCategory.findMany({
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        orderBy: { createdAt: 'desc' },
      });

      if (!mainCategories || mainCategories.length === 0) {
        return new NotFoundException('No main categories found');
      }

      let nextCursor: string | null = null;
      if (mainCategories.length > limit) {
        const nextItem = mainCategories.pop();
        nextCursor = nextItem?.id || null;
      }

      return {
        data: mainCategories,
        meta: {
          nextCursor,
          hasMore: nextCursor !== null,
          limit,
        },
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to retrieve main categories',
      );
    }
  }

  /**
   * Get educational main category by ID
   */
  async getEduMainCategoryById(id: string) {
    try {
      const mainCategory = await this.prisma.eduMainCategory.findUnique({
        where: { id },
        include: {
          subCategories: true,
        },
      });

      if (!mainCategory) {
        return new NotFoundException('Main category not found');
      }

      return mainCategory;
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to retrieve main category',
      );
    }
  }

  /**
   * Get educational subcategories by main category ID
   */
  async getEduSubCategoriesByMainCategoryId(
    mainCategoryId: string,
    limit: number = 15,
    cursor?: string,
  ) {
    try {
      const subCategories = await this.prisma.eduSubCategory.findMany({
        where: { mainCategoryId },
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        include: {
          mainCategory: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      if (!subCategories || subCategories.length === 0) {
        return new NotFoundException(
          'No sub categories found for this main category',
        );
      }

      let nextCursor: string | null = null;
      if (subCategories.length > limit) {
        const nextItem = subCategories.pop();
        nextCursor = nextItem?.id || null;
      }

      return {
        data: subCategories,
        meta: {
          nextCursor,
          hasMore: nextCursor !== null,
          limit,
        },
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to retrieve sub categories',
      );
    }
  }

  /**
   * Get educational subcategory by ID
   */
  async getEduSubCategoryById(id: string) {
    try {
      const subCategory = await this.prisma.eduSubCategory.findUnique({
        where: { id },
        include: {
          mainCategory: true,
          contents: {
            select: {
              id: true,
              title: true,
              description: true,
              language: true,
              createdAt: true,
              updatedAt: true,
            },
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      if (!subCategory) {
        return new NotFoundException('Sub category not found');
      }

      return subCategory;
    } catch (error) {
      throw new InternalServerErrorException('Failed to retrieve sub category');
    }
  }

  /**
   * Get all educational content (read-only for anonymous users)
   */
  async getAllEducationalContent(limit: number = 10, cursor?: string) {
    try {
      const educationalContents = await this.prisma.educationalContent.findMany(
        {
          take: limit + 1,
          cursor: cursor ? { id: cursor } : undefined,
          include: {
            subCategory: {
              include: {
                mainCategory: true,
              },
            },
            EduImage: {
              select: {
                id: true,
                url: true,
                mimeType: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      );

      if (!educationalContents || educationalContents.length === 0) {
        return new NotFoundException('No educational content found');
      }

      let nextCursor: string | null = null;
      if (educationalContents.length > limit) {
        const nextItem = educationalContents.pop();
        nextCursor = nextItem?.id || null;
      }

      return {
        data: educationalContents,
        meta: {
          nextCursor,
          hasMore: nextCursor !== null,
          limit,
        },
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to retrieve educational content: ' + error.message,
      );
    }
  }

  /**
   * Get educational content by ID
   */
  async getEducationalContentById(
    id: string,
    limit: number = 5,
    paragraphCursor?: string,
    subTopicCursor?: string,
  ) {
    try {
      const educationalContent =
        await this.prisma.educationalContent.findUnique({
          where: { id },
          include: {
            subCategory: {
              include: {
                mainCategory: true,
              },
            },
            paragraphs: {
              take: limit + 1,
              cursor: paragraphCursor ? { id: paragraphCursor } : undefined,
              orderBy: {
                order: 'asc',
              },
              include: {
                EduImage: {
                  select: {
                    id: true,
                    url: true,
                    mimeType: true,
                  },
                },
              },
            },
            eduSubTopics: {
              take: limit + 1,
              cursor: subTopicCursor ? { id: subTopicCursor } : undefined,
              orderBy: {
                order: 'asc',
              },
              include: {
                EduImage: {
                  select: {
                    id: true,
                    url: true,
                    mimeType: true,
                  },
                },
              },
            },
            EduImage: {
              select: {
                id: true,
                url: true,
                mimeType: true,
              },
            },
          },
        });

      if (!educationalContent) {
        return new NotFoundException('Educational content not found');
      }

      let nextParagraphCursor: string | null = null;
      if (educationalContent.paragraphs.length > limit) {
        const lastParagraph = educationalContent.paragraphs.pop();
        nextParagraphCursor = lastParagraph?.id || null;
      }

      let nextSubTopicCursor: string | null = null;
      if (educationalContent.eduSubTopics.length > limit) {
        const lastSubTopic = educationalContent.eduSubTopics.pop();
        nextSubTopicCursor = lastSubTopic?.id || null;
      }

      return {
        data: educationalContent,
        meta: {
          nextParagraphCursor,
          nextSubTopicCursor,
          hasMoreParagraphs: nextParagraphCursor !== null,
          hasMoreSubTopics: nextSubTopicCursor !== null,
          limit,
        },
      };
    } catch (error) {
      return new InternalServerErrorException(
        'Failed to retrieve educational content',
      );
    }
  }

  /**
   * Get educational content by subcategory
   */
  async getEducationalContentBySubCategory(
    subCategory: string,
    limit: number = 10,
    cursor?: string,
  ) {
    try {
      const educationalContents = await this.prisma.educationalContent.findMany(
        {
          where: { subCategory: { name: subCategory } },
          take: limit + 1,
          cursor: cursor ? { id: cursor } : undefined,
          include: {
            subCategory: {
              include: {
                mainCategory: true,
              },
            },
            EduImage: {
              select: {
                id: true,
                url: true,
                mimeType: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      );

      if (!educationalContents || educationalContents.length === 0) {
        return new NotFoundException(
          'No educational content found for this sub category',
        );
      }

      let nextCursor: string | null = null;
      if (educationalContents.length > limit) {
        const nextItem = educationalContents.pop();
        nextCursor = nextItem?.id || null;
      }

      return {
        data: educationalContents,
        meta: {
          nextCursor,
          hasMore: nextCursor !== null,
          limit,
        },
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to retrieve educational content by sub category',
      );
    }
  }

  /**
   * Get educational content by main category
   */
  async getEducationalContentByMainCategory(
    mainCategory: string,
    limit: number = 10,
    cursor?: string,
  ) {
    try {
      const educationalContents = await this.prisma.educationalContent.findMany(
        {
          where: { subCategory: { mainCategory: { name: mainCategory } } },
          take: limit + 1,
          cursor: cursor ? { id: cursor } : undefined,
          include: {
            subCategory: {
              include: {
                mainCategory: true,
              },
            },
            EduImage: {
              select: {
                id: true,
                url: true,
                mimeType: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      );

      if (!educationalContents || educationalContents.length === 0) {
        return new NotFoundException(
          'No educational content found for this main category',
        );
      }

      let nextCursor: string | null = null;
      if (educationalContents.length > limit) {
        const nextItem = educationalContents.pop();
        nextCursor = nextItem?.id || null;
      }

      return {
        data: educationalContents,
        meta: {
          nextCursor,
          hasMore: nextCursor !== null,
          limit,
        },
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to retrieve educational content by main category',
      );
    }
  }

  /**
   * Search educational content by title
   */
  async searchEducationalContentByTitle(
    title: string,
    limit: number = 10,
    cursor?: string,
  ) {
    try {
      const educationalContents = await this.prisma.educationalContent.findMany(
        {
          take: limit + 1,
          cursor: cursor ? { id: cursor } : undefined,
          where: {
            title: {
              contains: title,
              mode: 'insensitive',
            },
          },
          include: {
            subCategory: {
              include: {
                mainCategory: true,
              },
            },
            EduImage: {
              select: {
                id: true,
                url: true,
                mimeType: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      );

      if (!educationalContents || educationalContents.length === 0) {
        return new NotFoundException(
          'No educational content found matching the search term',
        );
      }

      let nextCursor: string | null = null;
      if (educationalContents.length > limit) {
        const nextItem = educationalContents.pop();
        nextCursor = nextItem?.id || null;
      }

      return {
        data: educationalContents,
        meta: {
          nextCursor,
          hasMore: nextCursor !== null,
          limit,
        },
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to search educational content',
      );
    }
  }

  /**
   * Get educational subtopics by content ID
   */
  async getEduSubTopicsByEduContentId(
    educationalContentId: string,
    limit: number = 5,
    cursor?: string,
  ) {
    try {
      const subTopics = await this.prisma.eduSubTopic.findMany({
        where: { eduContentId: educationalContentId },
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        orderBy: {
          order: 'asc',
        },
        include: {
          EduImage: {
            select: {
              id: true,
              url: true,
              mimeType: true,
            },
          },
        },
      });

      if (!subTopics || subTopics.length === 0) {
        return new NotFoundException(
          'No sub topics found for this educational content',
        );
      }

      let nextCursor: string | null = null;
      if (subTopics.length > limit) {
        const nextItem = subTopics.pop();
        nextCursor = nextItem?.id || null;
      }

      return {
        data: subTopics,
        meta: {
          nextCursor,
          hasMore: nextCursor !== null,
          limit,
        },
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to retrieve sub topics');
    }
  }

  /**
   * Get paragraphs by educational content ID
   */
  async getParagraphsByEduContentId(
    educationalContentId: string,
    limit: number = 5,
    cursor?: string,
  ) {
    try {
      const paragraphs = await this.prisma.paragraph.findMany({
        where: { eduContentId: educationalContentId },
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        orderBy: {
          order: 'asc',
        },
        include: {
          EduImage: {
            select: {
              id: true,
              url: true,
              mimeType: true,
            },
          },
        },
      });

      if (!paragraphs || paragraphs.length === 0) {
        return new NotFoundException(
          'No paragraphs found for this educational content',
        );
      }

      let nextCursor: string | null = null;
      if (paragraphs.length > limit) {
        const nextItem = paragraphs.pop();
        nextCursor = nextItem?.id || null;
      }

      return {
        data: paragraphs,
        meta: {
          nextCursor,
          hasMore: nextCursor !== null,
          limit,
        },
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to retrieve paragraphs');
    }
  }

  /**
   * Get paragraphs by sub topic ID
   */
  async getParagraphsBySubTopicId(
    subTopicId: string,
    limit: number = 5,
    cursor?: string,
  ) {
    try {
      const paragraphs = await this.prisma.paragraph.findMany({
        where: { eduSubTopicId: subTopicId },
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        orderBy: {
          order: 'asc',
        },
        include: {
          EduImage: {
            select: {
              id: true,
              url: true,
              mimeType: true,
            },
          },
        },
      });

      if (!paragraphs || paragraphs.length === 0) {
        return new NotFoundException('No paragraphs found for this sub topic');
      }

      let nextCursor: string | null = null;
      if (paragraphs.length > limit) {
        const nextItem = paragraphs.pop();
        nextCursor = nextItem?.id || null;
      }

      return {
        data: paragraphs,
        meta: {
          nextCursor,
          hasMore: nextCursor !== null,
          limit,
        },
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to retrieve paragraphs by sub topic id',
      );
    }
  }
}
