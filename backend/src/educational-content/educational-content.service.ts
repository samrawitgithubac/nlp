import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateEducationalContentDto, EduMainCatagoryDto, EduSubCategoryDto, EduSubTopicDto, ParagraphDto, UpdateEducationalContentDto } from './dto/eduational-content.dto';

import * as Multer from 'multer';
import * as fs from 'fs';
import * as path from 'path';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EducationalContentService {
    baseUrl: string;

    constructor(private prisma: PrismaService, private config: ConfigService) {
        this.baseUrl = this.config.get<string>('BASE_URL') || 'http://localhost:3000';
    }
    async getAllEduMainCategories(limit: number = 15, cursor?: string) {
        try {
            const mainCategories = await this.prisma.eduMainCategory.findMany({
                take: limit + 1, // fetch one extra item to check if there's a next page
                // skip: cursor ? 1 : 0,
                cursor: cursor ? { id: cursor } : undefined,
            });

            if (!mainCategories || mainCategories.length === 0) {
                return new NotFoundException('No main categories found');
            }

            // determine if there is a next page
            let nextCursor: string | null = null;
            if (mainCategories.length > limit) {
                const nextItem = mainCategories.pop(); // remove the extra one
                nextCursor = nextItem?.id || null;
            }


            return {
                data: mainCategories,
                meta: {
                    nextCursor,
                    hasMore: nextCursor !== null,
                    limit,
                }
            };
        } catch (error) {
            throw new InternalServerErrorException('Failed to retrieve main categories');
        }
    }

    async getEduMainCategoryById(id: string) {
        try {
            const mainCategory = await this.prisma.eduMainCategory.findUnique({
                where: { id },
            });

            if (!mainCategory) {
                return new NotFoundException('Main category not found');
            }

            return mainCategory;
        } catch (error) {
            throw new InternalServerErrorException('Failed to retrieve main category');
        }
    }

    async getEduMainCategoryByName(name: string, limit: number = 15, cursor?: string) {
        try {
            const mainCategory = await this.prisma.eduMainCategory.findMany({
                where: {
                    name: {
                        contains: name,
                        mode: 'insensitive'
                    }
                },
                take: limit + 1, // fetch one extra item to check if there's a next page
                // skip: cursor ? 1 : 0,
                cursor: cursor ? { id: cursor } : undefined,
                include: {
                    subCategories: true
                }
            });

            if (!mainCategory || mainCategory.length === 0) {
                return new NotFoundException('Main category not found');
            }

            // determine if there is a next page
            let nextCursor: string | null = null;
            if (mainCategory.length > limit) {
                const nextItem = mainCategory.pop();
                nextCursor = nextItem?.id || null;
            }

            return {
                data: mainCategory,
                meta: {
                    nextCursor,
                    hasMore: nextCursor !== null,
                    limit,
                }
            };
        } catch (error) {
            throw new InternalServerErrorException('Failed to retrieve main category');
        }
    }

    async createEduMainCategory(dto: EduMainCatagoryDto) {
        try {
            const existingCategory = await this.prisma.eduMainCategory.findUnique({
                where: { name: dto.name }
            });

            if (existingCategory) {
                return new ConflictException('Main category with this name already exists');
            }

            const eduMainCategory = await this.prisma.eduMainCategory.create({
                data: {
                    name: dto.name,
                    subCategories: {
                        create: dto.subCategories?.map(subCategory => ({
                            name: subCategory.name,
                        }))
                    }
                },
            });

            return eduMainCategory;
        } catch (error) {
            throw new InternalServerErrorException('Failed to create main category');
        }
    }

    async updateEduMainCategory(id: string, dto: EduMainCatagoryDto) {
        try {
            const existingCategory = await this.prisma.eduMainCategory.findUnique({
                where: { id }
            });

            if (!existingCategory) {
                return new NotFoundException('Main category not found');
            }

            const existingNameCategory = await this.prisma.eduMainCategory.findUnique({
                where: { name: dto.name }
            });

            if (existingNameCategory && existingNameCategory.id !== id) {
                return new ConflictException('Main category with this name already exists');
            }

            const existingSubCategories = await Promise.all(
                dto.subCategories?.map(subCategory =>
                    this.prisma.eduSubCategory.findFirst({
                        where: {
                            name: subCategory.name,
                            mainCategoryId: id,
                        },
                    })!
                ) || []
            );

            const duplicateSubCategoryNames = existingSubCategories
                .filter(Boolean)
                .map(subCategory => subCategory?.name);
            if (duplicateSubCategoryNames && duplicateSubCategoryNames.length > 0) {
                return new ConflictException(
                    `Sub category with name ${duplicateSubCategoryNames.join(', ')} already exists in this main category name: ${dto.name}`
                );
            }


            const updatedCategory = await this.prisma.eduMainCategory.update({
                where: { id },
                data: {
                    name: dto.name,
                    subCategories: {
                        upsert: dto.subCategories?.map(subCategory => ({
                            where: { id: subCategory.id || '' }, // Use empty string if id is not provided
                            create: { name: subCategory.name },
                            update: { name: subCategory.name }
                        })) || []
                    }
                },
            });

            return updatedCategory;
        }
        catch (error) {
            throw new InternalServerErrorException('Failed to update main category');
        }
    }

    async deleteEduMainCategory(id: string) {
        try {
            const existingCategory = await this.prisma.eduMainCategory.findUnique({
                where: { id }
            });

            if (!existingCategory) {
                return new NotFoundException('Main category not found');
            }

            await this.prisma.eduMainCategory.delete({
                where: { id },

            });

            return { message: 'Main category deleted successfully' };
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete main category');
        }
    }

    async getEduSubCatagoriesByMainCatagoryId(mainCategoryId: string, limit: number = 15, cursor?: string) {
        try {
            const subCategories = await this.prisma.eduSubCategory.findMany({
                where: { mainCategoryId },
                take: limit + 1, // fetch one extra item to check if there's a next page
                // skip: cursor ? 1 : 0,
                cursor: cursor ? { id: cursor } : undefined,
                include: {
                    mainCategory: true
                }
            });
            if (!subCategories || subCategories.length === 0) {
                return new NotFoundException('No sub categories found for this main category');
            }
            // determine if there is a next page
            let nextCursor: string | null = null;
            if (subCategories.length > limit) {
                const nextItem = subCategories.pop(); // remove the extra one
                nextCursor = nextItem?.id || null;
            }

            return {
                data: subCategories,
                meta: {
                    nextCursor,
                    hasMore: nextCursor !== null,
                    limit,
                }
            };
        } catch (error) {
            throw new InternalServerErrorException('Failed to retrieve sub categories');
        }
    }

    async getAllEduSubCatagoriesByName(name: string, limit: number = 15, cursor?: string) {
        try {
            const subCategories = await this.prisma.eduSubCategory.findMany({
                where: {
                    name: {
                        contains: name,
                        mode: 'insensitive'
                    }
                },
                take: limit + 1, // fetch one extra item to check if there's a next page
                // skip: cursor ? 1 : 0,
                cursor: cursor ? { id: cursor } : undefined,
            });
            if (!subCategories || subCategories.length === 0) {
                return new NotFoundException('No sub categories found');
            }
            // determine if there is a next page
            let nextCursor: string | null = null;
            if (subCategories.length > limit) {
                const nextItem = subCategories.pop(); // remove the extra one
                nextCursor = nextItem?.id || null;
            }
            return {
                data: subCategories,
                meta: {
                    nextCursor,
                    hasMore: nextCursor !== null,
                    limit,
                }
            };
        } catch (error) {
            throw new InternalServerErrorException('Failed to retrieve sub categories');
        }
    }

    async getEduSubCategoryById(id: string) {
        try {
            const subCategory = await this.prisma.eduSubCategory.findUnique({
                where: { id },
                include: {
                    mainCategory: true
                }
            });

            if (!subCategory) {
                return new NotFoundException('Sub category not found');
            }

            return subCategory;
        } catch (error) {
            throw new InternalServerErrorException('Failed to retrieve sub category');
        }
    }

    async createEduSubCategory(mainCategoryName: string, dto: EduSubCategoryDto) {
        try {
            const existingMainCategory = await this.prisma.eduMainCategory.findUnique({
                where: { name: mainCategoryName }
            });

            if (!existingMainCategory) {
                return new NotFoundException(`Main category not found with this name: ${mainCategoryName}`);
            }

            const existingSubCategory = await this.prisma.eduSubCategory.findFirst({
                where: { name: dto.name, mainCategoryId: existingMainCategory.id }
            });

            if (existingSubCategory) {
                return new ConflictException(`Sub category with this name: ${dto.name} already exists in the main category: ${mainCategoryName}`);
            }

            const subCategory = await this.prisma.eduSubCategory.create({
                data: {
                    name: dto.name,
                    mainCategory: { connect: { name: mainCategoryName } }
                }
            });

            return subCategory;
        } catch (error) {
            throw new InternalServerErrorException('Failed to create sub category');
        }
    }

    async updateEduSubCategory(id: string, name: string) {
        try {
            const existingSubCategory = await this.prisma.eduSubCategory.findUnique({
                where: { id },
                include: {
                    mainCategory: true
                }
            });

            if (!existingSubCategory) {
                return new NotFoundException('Sub category not found');
            }

            const existingNameSubCategory = await this.prisma.eduSubCategory.findFirst({
                where: { name, mainCategoryId: existingSubCategory.mainCategoryId }
            });

            if (existingNameSubCategory && existingNameSubCategory.id !== id) {
                return new ConflictException(`Sub category with this name: ${name} already exists in the main category name: ${existingSubCategory.mainCategory.name}`);
            }


            const updatedSubCategory = await this.prisma.eduSubCategory.update({
                where: { id },
                data: {
                    name: name,
                }
            });

            return updatedSubCategory;
        } catch (error) {
            throw new InternalServerErrorException('Failed to update sub category');
        }
    }

    async deleteEduSubCategory(id: string) {
        try {
            const existingSubCategory = await this.prisma.eduSubCategory.findUnique({
                where: { id }
            });

            if (!existingSubCategory) {
                return new NotFoundException('Sub category not found');
            }

            const deletedSubCategory = await this.prisma.eduSubCategory.delete({
                where: { id }
            });

            return deletedSubCategory;
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete sub category');
        }
    }

    async getAllEducationalContent(limit: number = 10, cursor?: string) {
        try {
            const educationalContents = await this.prisma.educationalContent.findMany({
                take: limit + 1, // fetch one extra item to check if there's a next page
                // skip: cursor ? 1 : 0,
                cursor: cursor ? { id: cursor } : undefined,
                include: {
                    subCategory: {
                        include: {
                            mainCategory: true
                        }
                    },
                    EduImage: true,
                }
            });

            if (!educationalContents || educationalContents.length === 0) {
                return new NotFoundException('No educational content found');
            }
            // determine if there is a next page
            let nextCursor: string | null = null;
            if (educationalContents.length > limit) {
                const nextItem = educationalContents.pop(); // remove the extra one
                nextCursor = nextItem?.id || null;
            }

            return {
                data: educationalContents,
                meta: {
                    nextCursor,
                    hasMore: nextCursor !== null,
                    limit,
                }
            };
        } catch (error) {
            throw new InternalServerErrorException('Failed to retrieve educational content: ' + error.message);
        }
    }


    async getEducationalContentById(id: string, limit: number = 5, paragraphCursor?: string, subTopicCursor?: string) {
        try {
            const educationalContent = await this.prisma.educationalContent.findUnique({
                where: { id },
                include: {
                    subCategory: {
                        include: {
                            mainCategory: true
                        }
                    },
                    paragraphs: {
                        take: limit + 1, // fetch one extra item to check if there's a next page
                        // skip: paragraphCursor ? 1 : 0,
                        cursor: paragraphCursor ? { id: paragraphCursor } : undefined,
                        orderBy: {
                            order: 'asc'
                        },
                        include: {
                            EduImage: true,
                        }
                    },
                    eduSubTopics: {
                        take: limit + 1, // fetch one extra item to check if there's a next page
                        // skip: subTopicCursor ? 1 : 0,
                        cursor: subTopicCursor ? { id: subTopicCursor } : undefined,
                        orderBy: {
                            order: 'asc'
                        },
                    },
                    EduImage: true,
                }
            });

            if (!educationalContent) {
                return new NotFoundException('Educational content not found');
            }

            // determine if there is a next page for paragraphs
            let nextParagraphCursor: string | null = null;
            if (educationalContent.paragraphs.length > limit) {
                const lastParagraph = educationalContent.paragraphs.pop(); // remove the extra one
                nextParagraphCursor = lastParagraph?.id || null;
            }

            // determine if there is a next page for sub topics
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
                }
            };
        } catch (error) {
            return new InternalServerErrorException('Failed to retrieve educational content');
        }
    }

    async getEducationalContentByTitle(title: string, limit: number = 10, cursor?: string) {
        try {
            const educationalContents = await this.prisma.educationalContent.findMany({
                take: limit + 1, // fetch one extra item to check if there's a next page
                // skip: cursor ? 1 : 0,
                cursor: cursor ? { id: cursor } : undefined,
                where: {
                    title: {
                        contains: title,
                        mode: 'insensitive'
                    }
                },
                include: {
                    subCategory: {
                        include: {
                            mainCategory: true
                        }
                    },
                }
            });

            if (!educationalContents || educationalContents.length === 0) {
                return new NotFoundException('Educational contents not found');
            }

            // determine if there is a next page
            let nextCursor: string | null = null;
            if (educationalContents.length > limit) {
                const nextItem = educationalContents.pop(); // remove the extra one
                nextCursor = nextItem?.id || null;
            }
            return {
                data: educationalContents,
                meta: {
                    nextCursor,
                    hasMore: nextCursor !== null,
                    limit,
                }
            };
        } catch (error) {
            throw new InternalServerErrorException('Failed to retrieve educational content by title');
        }
    }

    async getEducationalContentBySubCategory(subCategory: string, limit: number = 10, cursor?: string) {
        try {
            const educationalContents = await this.prisma.educationalContent.findMany({
                where: { subCategory: { name: subCategory } },
                take: limit + 1, // fetch one extra item to check if there's a next page
                // skip: cursor ? 1 : 0,
                cursor: cursor ? { id: cursor } : undefined,
                include: {
                    paragraphs: {
                        orderBy: {
                            order: 'asc'
                        }
                    },
                }
            });

            if (!educationalContents || educationalContents.length === 0) {
                return new NotFoundException('No educational content found for this sub category');
            }

            // determine if there is a next page
            let nextCursor: string | null = null;
            if (educationalContents.length > limit) {
                const nextItem = educationalContents.pop(); // remove the extra one
                nextCursor = nextItem?.id || null;
            }
            return {
                data: educationalContents,
                meta: {
                    nextCursor,
                    hasMore: nextCursor !== null,
                    limit,
                }
            };
        } catch (error) {
            throw new InternalServerErrorException('Failed to retrieve educational content by sub category');
        }
    }

    async getEducationalContentByMainCategory(mainCategory: string, limit: number = 10, cursor?: string) {
        try {
            const educationalContents = await this.prisma.educationalContent.findMany({
                where: { subCategory: { mainCategory: { name: mainCategory } } },
                take: limit + 1, // fetch one extra item to check if there's a next page
                // skip: cursor ? 1 : 0,
                cursor: cursor ? { id: cursor } : undefined,
                include: {
                    subCategory: true,
                    paragraphs: {
                        orderBy: {
                            order: 'asc'
                        }
                    },
                }
            });

            if (!educationalContents || educationalContents.length === 0) {
                return new NotFoundException('No educational content found for this main category');
            }

            // determine if there is a next page
            let nextCursor: string | null = null;
            if (educationalContents.length > limit) {
                const nextItem = educationalContents.pop(); // remove the extra one
                nextCursor = nextItem?.id || null;
            }
            return {
                data: educationalContents,
                meta: {
                    nextCursor,
                    hasMore: nextCursor !== null,
                    limit,
                }
            };
        } catch (error) {
            throw new InternalServerErrorException('Failed to retrieve educational content by main category');
        }
    }

    async createEducationalContent(dto: CreateEducationalContentDto) {
        try {
            const existingSubCategory = await this.prisma.eduSubCategory.findUnique({
                where: { id: dto.eduSubCategoryId }
            });

            if (!existingSubCategory) {
                return new NotFoundException('Educational subcategory not found');
            }

            const educationalContent = await this.prisma.educationalContent.create({
                data: {
                    title: dto.title,
                    description: dto.description,
                    language: dto.language,
                    subCategory: { connect: { id: dto.eduSubCategoryId } },
                    paragraphs: {
                        create: dto.paragraphs?.map(paragraph => ({
                            text: paragraph.text,
                            order: paragraph.order
                        }))
                    },
                    // eduSubTopics: {
                    //     create: dto.eduSubTopics?.map(subTopic => ({
                    //         title: subTopic.title,
                    //         order: subTopic.order,
                    //         paragraphs: {
                    //             create: subTopic.paragraphs?.map(paragraph => ({
                    //                 text: paragraph.text,
                    //                 order: paragraph.order
                    //             })),
                    //         },
                    //         children: {
                    //             create: subTopic.children?.map(childTopic => ({
                    //                 title: childTopic.title,
                    //                 order: childTopic.order,
                    //                 paragraphs: {
                    //                     create: childTopic.paragraphs?.map(paragraph => ({
                    //                         text: paragraph.text,
                    //                         order: paragraph.order
                    //                     })),
                    //                 },
                    //                 // Note: Further nesting can be added here if needed
                    //             }))
                    //         }
                    //     }))
                    // }
                },
                include: {
                    subCategory: {
                        include: {
                            mainCategory: true
                        }
                    },
                },
            });
            return educationalContent;
        } catch (error) {
            throw new InternalServerErrorException('Failed to create educational content');
        }
    }

    async updateEducationalContent(id: string, dto: UpdateEducationalContentDto) {
        try {
            const existingContent = await this.prisma.educationalContent.findUnique({
                where: { id }
            });
            if (!existingContent) {
                return new NotFoundException('Educational content not found');
            }

            if (dto.eduSubCategoryId) {
                const existingSubCategory = await this.prisma.eduSubCategory.findUnique({
                    where: { id: dto.eduSubCategoryId }
                });

                if (!existingSubCategory) {
                    return new NotFoundException('Educational subcategory not found');
                }
            }

            const educationalContent = await this.prisma.educationalContent.update({
                where: { id },
                data: {
                    title: dto.title,
                    description: dto.description,
                    language: dto.language,
                    subCategory: dto.eduSubCategoryId ? { connect: { id: dto.eduSubCategoryId } } : undefined,
                    paragraphs: {
                        upsert: dto.paragraphs?.map(paragraph => ({
                            where: { id: paragraph.id || '' }, // Use empty string if id is not provided
                            create: {
                                text: paragraph.text,
                                order: paragraph.order
                            },
                            update: {
                                text: paragraph.text,
                                order: paragraph.order
                            }
                        })) || []
                    },
                    // eduSubTopics: {
                    //     upsert: dto.eduSubTopics?.map(subTopic => ({
                    //         where: { id: subTopic.id || '' }, // Use empty string if id is not provided
                    //         create: {
                    //             title: subTopic.title,
                    //             order: subTopic.order,
                    //             paragraphs: {
                    //                 create: subTopic.paragraphs?.map(paragraph => ({
                    //                     text: paragraph.text,
                    //                     order: paragraph.order
                    //                 }))
                    //             }
                    //         },
                    //         update: {
                    //             title: subTopic.title,
                    //             order: subTopic.order,
                    //             paragraphs: {
                    //                 upsert: subTopic.paragraphs?.map(paragraph => ({
                    //                     where: { id: paragraph.id || '' }, // Use empty string if id is not provided
                    //                     create: {
                    //                         text: paragraph.text,
                    //                         order: paragraph.order
                    //                     },
                    //                     update: {
                    //                         text: paragraph.text,
                    //                         order: paragraph.order
                    //                     }
                    //                 })) || []
                    //             }
                    //         }
                    //     })) || []
                    // }
                },
                include: {
                    subCategory: {
                        include: {
                            mainCategory: true
                        }
                    },
                    // paragraphs: {
                    //     orderBy: {
                    //         order: 'asc'
                    //     }
                    // },
                    // eduSubTopics: {
                    //     orderBy: {
                    //         order: 'asc'
                    //     },
                    //     include: {
                    //         paragraphs: {
                    //             orderBy: {
                    //                 order: 'asc'
                    //             }
                    //         },
                    //     }
                    // }
                }
            });
            return educationalContent;
        } catch (error) {
            throw new InternalServerErrorException('Failed to update educational content');
        }
    }

    async deleteEducationalContent(id: string) {
        try {
            const existingContent = await this.prisma.educationalContent.findUnique({
                where: { id }
            });

            if (!existingContent) {
                return new NotFoundException('Educational content not found');
            }

            await this.prisma.educationalContent.delete({
                where: { id },
                // include: {
                //     subCategory: true,
                //     paragraphs: {
                //         orderBy: {
                //             order: 'asc'
                //         }
                //     },
                //     eduSubTopics: {
                //         orderBy: {
                //             order: 'asc'
                //         },
                //         include: {
                //             paragraphs: {
                //                 orderBy: {
                //                     order: 'asc'
                //                 }
                //             },
                //         }
                //     }
                // }
            });
            return { message: 'Educational content deleted successfully' };
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete educational content');
        }
    }

    async getEduSubTopicsByEduContentId(educationalContentId: string, limit: number = 5, cursor?: string) {
        try {
            const subTopics = await this.prisma.eduSubTopic.findMany({
                where: { eduContentId: educationalContentId },
                take: limit + 1, // fetch one extra item to check if there's a next page
                // skip: cursor ? 1 : 0,
                cursor: cursor ? { id: cursor } : undefined,
                orderBy: {
                    order: 'asc'
                },
                include: {
                    EduImage: true,
                }
            });

            if (!subTopics || subTopics.length === 0) {
                return new NotFoundException('No sub topics found for this educational content');
            }

            // determine if there is a next page
            let nextCursor: string | null = null;
            if (subTopics.length > limit) {
                const nextItem = subTopics.pop(); // remove the extra one
                nextCursor = nextItem?.id || null;
            }
            return {
                data: subTopics,
                meta: {
                    nextCursor,
                    hasMore: nextCursor !== null,
                    limit,
                }
            };
        } catch (error) {
            throw new InternalServerErrorException('Failed to retrieve sub topics');
        }
    }

    async getEduSubTopicsByParentId(parentId: string, limit: number = 5, cursor?: string) {
        try {
            const subTopics = await this.prisma.eduSubTopic.findMany({
                where: { parentId: parentId },
                take: limit + 1, // fetch one extra item to check if there's a next page
                // skip: cursor ? 1 : 0,
                cursor: cursor ? { id: cursor } : undefined,
                orderBy: {
                    order: 'asc'
                },
                include: {
                    EduImage: true,
                }
            });
            if (!subTopics || subTopics.length === 0) {
                return new NotFoundException('No sub topics found for this parent sub topic');
            }

            // determine if there is a next page
            let nextCursor: string | null = null;
            if (subTopics.length > limit) {
                const nextItem = subTopics.pop(); // remove the extra one
                nextCursor = nextItem?.id || null;
            }

            return {
                data: subTopics,
                meta: {
                    nextCursor,
                    hasMore: nextCursor !== null,
                    limit,
                }
            };
        } catch (error) {
            throw new InternalServerErrorException('Failed to retrieve sub topics by parent id');
        }
    }

    async createEduSubTopic(educationalContentId: string, dto: EduSubTopicDto) {
        try {
            const existingContent = await this.prisma.educationalContent.findUnique({
                where: { id: educationalContentId }
            });

            if (!existingContent) {
                return new NotFoundException('Educational content not found');
            }

            const subTopic = await this.prisma.eduSubTopic.create({
                data: {
                    title: dto.title,
                    order: dto.order,
                    educationalContent: { connect: { id: educationalContentId } },
                    paragraphs: {
                        create: dto.paragraphs?.map(paragraph => ({
                            text: paragraph.text,
                            order: paragraph.order
                        }))
                    }
                },
                // include: {
                //     paragraphs: {
                //         orderBy: {
                //             order: 'asc'
                //         }
                //     }
                // }
            });

            return subTopic;
        }
        catch (error) {
            throw new InternalServerErrorException('Failed to create sub topic');
        }
    }

    async createChildEduSubTopic(parentSubTopicId: string, dto: EduSubTopicDto) {
        try {
            const existingSubTopic = await this.prisma.eduSubTopic.findUnique({
                where: { id: parentSubTopicId }
            });
            if (!existingSubTopic) {
                return new NotFoundException('Parent sub topic not found');
            }
            const subTopic = await this.prisma.eduSubTopic.create({
                data: {
                    title: dto.title,
                    order: dto.order,
                    parent: { connect: { id: parentSubTopicId } },
                    paragraphs: {
                        create: dto.paragraphs?.map(paragraph => ({
                            text: paragraph.text,
                            order: paragraph.order
                        }))
                    }
                },
            });
            return subTopic;
        } catch (error) {
            throw new InternalServerErrorException('Failed to create child sub topic');
        }
    }

    async updateEduSubTopic(id: string, dto: EduSubTopicDto) {
        try {
            const existingSubTopic = await this.prisma.eduSubTopic.findUnique({
                where: { id }
            });

            if (!existingSubTopic) {
                return new NotFoundException('Sub topic not found');
            }

            const updatedSubTopic = await this.prisma.eduSubTopic.update({
                where: { id },
                data: {
                    title: dto.title,
                    order: dto.order,
                    paragraphs: {
                        upsert: dto.paragraphs?.map(paragraph => ({
                            where: { id: paragraph.id || '' }, // Use empty string if id is not provided
                            create: {
                                text: paragraph.text,
                                order: paragraph.order
                            },
                            update: {
                                text: paragraph.text,
                                order: paragraph.order
                            }
                        })) || []
                    }
                },
                // include: {
                //     paragraphs: {
                //         orderBy: {
                //             order: 'asc'
                //         }
                //     }
                // }
            });

            return updatedSubTopic;
        } catch (error) {
            throw new InternalServerErrorException('Failed to update sub topic');
        }
    }

    async deleteEduSubTopic(id: string) {
        try {
            const existingSubTopic = await this.prisma.eduSubTopic.findUnique({
                where: { id }
            });

            if (!existingSubTopic) {
                return new NotFoundException('Sub topic not found');
            }

            await this.prisma.eduSubTopic.delete({
                where: { id },
                // include: {
                //     paragraphs: {
                //         orderBy: {
                //             order: 'asc'
                //         }
                //     }
                // }
            });

            return { message: 'Sub topic deleted successfully' };
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete sub topic');
        }
    }

    async getParagraphsByEduContentId(educationalContentId: string, limit: number = 5, cursor?: string) {
        try {
            const paragraphs = await this.prisma.paragraph.findMany({
                where: { eduContentId: educationalContentId },
                take: limit + 1, // fetch one extra item to check if there's a next page
                // skip: cursor ? 1 : 0,
                cursor: cursor ? { id: cursor } : undefined,
                orderBy: {
                    order: 'asc'
                },
                include: {
                    EduImage: true,
                }
            });
            if (!paragraphs || paragraphs.length === 0) {
                return new NotFoundException('No paragraphs found for this educational content');
            }

            // determine if there is a next page
            let nextCursor: string | null = null;
            if (paragraphs.length > limit) {
                const nextItem = paragraphs.pop(); // remove the extra one
                nextCursor = nextItem?.id || null;
            }

            return {
                data: paragraphs,
                meta: {
                    nextCursor,
                    hasMore: nextCursor !== null,
                    limit,
                }
            };
        } catch (error) {
            throw new InternalServerErrorException('Failed to retrieve paragraphs');
        }
    }

    async getParagraphsBySubTopicId(subTopicId: string, limit: number = 5, cursor?: string) {
        try {
            const paragraphs = await this.prisma.paragraph.findMany({
                where: { eduSubTopicId: subTopicId },
                take: limit + 1, // fetch one extra item to check if there's a next page
                // skip: cursor ? 1 : 0,
                cursor: cursor ? { id: cursor } : undefined,
                orderBy: {
                    order: 'asc'
                },
                include: {
                    EduImage: true,
                }
            });
            if (!paragraphs || paragraphs.length === 0) {
                return new NotFoundException('No paragraphs found for this sub topic');
            }
            // determine if there is a next page
            let nextCursor: string | null = null;
            if (paragraphs.length > limit) {
                const nextItem = paragraphs.pop(); // remove the extra one
                nextCursor = nextItem?.id || null;
            }

            return {
                data: paragraphs,
                meta: {
                    nextCursor,
                    hasMore: nextCursor !== null,
                    limit,
                }
            };
        } catch (error) {
            throw new InternalServerErrorException('Failed to retrieve paragraphs by sub topic id');
        }
    }

    async createEduContentParagraph(educationalContentId: string, dto: ParagraphDto) {
        try {
            const existingContent = await this.prisma.educationalContent.findUnique({
                where: { id: educationalContentId }
            });

            if (!existingContent) {
                return new NotFoundException('Educational content not found');
            }

            const paragraph = await this.prisma.paragraph.create({
                data: {
                    text: dto.text,
                    order: dto.order,
                    educationalContent: { connect: { id: educationalContentId } }
                }
            });

            return paragraph;
        } catch (error) {
            throw new InternalServerErrorException('Failed to create paragraph');
        }
    }

    async createEduSubTopicParagraph(subTopicId: string, dto: ParagraphDto) {
        try {
            const existingSubTopic = await this.prisma.eduSubTopic.findUnique({
                where: { id: subTopicId }
            });

            if (!existingSubTopic) {
                return new NotFoundException('Sub topic not found');
            }

            const paragraph = await this.prisma.paragraph.create({
                data: {
                    text: dto.text,
                    order: dto.order,
                    eduSubTopic: { connect: { id: subTopicId } }
                }
            });

            return paragraph;
        } catch (error) {
            throw new InternalServerErrorException('Failed to create sub topic paragraph');
        }
    }

    async updateParagraph(id: string, dto: ParagraphDto) {
        try {
            const existingParagraph = await this.prisma.paragraph.findUnique({
                where: { id }
            });

            if (!existingParagraph) {
                return new NotFoundException('Paragraph not found');
            }

            const updatedParagraph = await this.prisma.paragraph.update({
                where: { id },
                data: {
                    text: dto.text,
                    order: dto.order
                }
            });

            return updatedParagraph;
        } catch (error) {
            throw new InternalServerErrorException('Failed to update paragraph');
        }
    }

    async deleteParagraph(id: string) {
        try {
            const existingParagraph = await this.prisma.paragraph.findUnique({
                where: { id }
            });

            if (!existingParagraph) {
                return new NotFoundException('Paragraph not found');
            }

            const deletedParagraph = await this.prisma.paragraph.delete({
                where: { id }
            });

            return deletedParagraph;
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete paragraph');
        }
    }
    async uploadImageForEducationalContent(eduContentId: string, file:Multer.File) {
        const existingContent = await this.prisma.educationalContent.findUnique({
            where: { id: eduContentId }
        });
        if (!existingContent) {
            return new NotFoundException('Educational content not found');
        }

        const fileName = `${Date.now()}-${file.originalname}`;
        const filePath = path.join(process.cwd(), 'uploads', fileName);

        // save file locally
        await fs.promises.writeFile(filePath, file.buffer);

        const url = `${this.baseUrl}/uploads/${fileName}`;

        const image = await this.prisma.eduImage.create({
            data: {
                url: url,
                mimeType: file.mimetype,
                educationalContent: { connect: { id: eduContentId } }
            }
        })

        return image;
    }

    async uploadImageForEduSubTopic(eduSubTopicId: string, file: Multer.File) {
        const existingSubTopic = await this.prisma.eduSubTopic.findUnique({
            where: { id: eduSubTopicId }
        });
        if (!existingSubTopic) {
            return new NotFoundException('Educational sub topic not found');
        }

        const fileName = `${Date.now()}-${file.originalname}`;
        const filePath = path.join(process.cwd(), 'uploads', fileName);

        // save file locally
        await fs.promises.writeFile(filePath, file.buffer);

        const url = `${this.baseUrl}/uploads/${fileName}`;


        const image = await this.prisma.eduImage.create({
            data: {
                url: url,
                mimeType: file.mimetype,
                eduSubTopic: { connect: { id: eduSubTopicId } }
            }
        })

        return image;
    }

    async uploadImageForEduParagraph(eduParagraphId: string, file: Multer.File) {
        const existingParagraph = await this.prisma.paragraph.findUnique({
            where: { id: eduParagraphId }
        });
        if (!existingParagraph) {
            return new NotFoundException('Educational content not found');
        }

        const fileName = `${Date.now()}-${file.originalname}`;
        const filePath = path.join(process.cwd(), 'uploads', fileName);

        // save file locally
        await fs.promises.writeFile(filePath, file.buffer);

        const url = `${this.baseUrl}/uploads/${fileName}`;


        const image = await this.prisma.eduImage.create({
            data: {
                url: url,
                mimeType: file.mimetype,
                eduParagraph: { connect: { id: eduParagraphId } }
            }
        })

        return image;
    }

    async getImageById(
        id: string,
    ) {
        const image = await this.prisma.eduImage.findUnique({
            where: { id },
        });

        if (!image) {
            throw new NotFoundException('Image not found');
        }

        return image;
    }

    async updateImageById(id: string, file: Multer.File) {
        const image = await this.prisma.eduImage.findUnique({
            where: { id }
        });
        if (!image) {
            return new NotFoundException('Image not found');
        }

        // delete old file
        const oldPath = path.join(process.cwd(), image.url.replace(`${this.baseUrl}/`, ''));
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);

        const fileName = `${Date.now()}-${file.originalname}`;
        const filePath = path.join(process.cwd(), 'uploads', fileName);
        await fs.promises.writeFile(filePath, file.buffer);

        const url = `${this.baseUrl}/uploads/${fileName}`;
        const updatedImage = await this.prisma.eduImage.update({
            where: { id },
            data: {
                url: url,
                mimeType: file.mimetype,
            }
        });
        return updatedImage;
    }

    async deleteImageById(id: string) {
        const image = await this.prisma.eduImage.findUnique({
            where: { id }
        });
        if (!image) {
            return new NotFoundException('Image not found');
        }

        // delete old file
        const oldPath = path.join(process.cwd(), image.url.replace(`${this.baseUrl}/`, ''));
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        // delete db record
        await this.prisma.eduImage.delete({
            where: { id }
        });
        return { message: 'Image deleted successfully' };
    }

}
