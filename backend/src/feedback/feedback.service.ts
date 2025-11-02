import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { FeedbackDto, UpdateFeedbackDto } from './dto';
import { first } from 'rxjs';

@Injectable()
export class FeedbackService {
    constructor(private prisma: PrismaService){}

    async getFeedbacks() {
        try {
            const feedbacks = await this.prisma.feedback.findMany({
                include: {
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },
                    replies: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    firstName: true,
                                    lastName: true,
                                    email: true,
                                },
                            },
                            Likes: true,
                        },
                    },
                    Likes: true,
                },
            });
            if (feedbacks.length === 0 || !feedbacks) {
                return new NotFoundException('No feedbacks found.');
            }
            return feedbacks;
        } catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }

    async getFeedbacksByUser(userId: string) {
        try {
            const feedbacks = await this.prisma.feedback.findMany({
                where: {
                    userId
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },
                    replies: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    firstName: true,
                                    lastName: true,
                                    email: true,
                                },
                            },
                            Likes: true,
                        },
                    },
                    Likes: true,
                },
            });
            if (feedbacks.length === 0 || !feedbacks) {
                return new NotFoundException('No feedbacks found.');
            }
            return feedbacks;
        } catch (error) {
            return new InternalServerErrorException(error.message);
        }

    }   
    
    async getFeedbackById(feedbackId: string) {
        try {
            const feedback = await this.prisma.feedback.findUnique({
                where: {
                    feedbackId: feedbackId
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },
                    replies: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    firstName: true,
                                    lastName: true,
                                    email: true,
                                },
                            },
                            Likes: true,
                        },
                    },
                    Likes: true,
                },
            });
            if (!feedback) {
                return new NotFoundException(`Feedback with id ${feedbackId} not found.`);
            }
            return feedback;
        }
        catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }

    async createFeedback(userId: string, feedbackDto: FeedbackDto) {
        try {
            if (feedbackDto.parentFeedbackId) {
                const parentFeedback = await this.prisma.feedback.findUnique({
                    where: {
                        feedbackId: feedbackDto.parentFeedbackId,
                    },
                });
                if (!parentFeedback) {
                    return new NotFoundException(`Parent feedback with id ${feedbackDto.parentFeedbackId} not found.`);
                }
            }

            const feedback = await this.prisma.feedback.create({
                data: {
                    ...feedbackDto,
                    userId: userId,
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },
                    replies: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    firstName: true,
                                    lastName: true,
                                    email: true,
                                },
                            },
                            Likes: true,
                        },
                    },
                    Likes: true,
                },
            });
            return feedback;
        } catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }

    async toggleLike(userId: string, feedbackId: string) {
        try {
            const feedback = await this.prisma.feedback.findUnique({
                where: { feedbackId: feedbackId },
            });
            if(!feedback) {
                return new NotFoundException(`Feedback with id ${feedbackId} not found.`);
            }
            // Check if the user already liked the feedback
            const existingLike = await this.prisma.feedbackLike.findFirst({
                where: { userId, feedbackId },
            });
    
            if (existingLike) {
                // If already liked, remove the like (Unlike)
                return this.prisma.feedbackLike.delete({
                where: { likeId: existingLike.likeId },
                });
            } else {
                // Otherwise, add a new like
                return this.prisma.feedbackLike.create({
                data: { userId, feedbackId },
                });
            }
        } catch (error) {
            return new InternalServerErrorException(error.message); 
        }
    }
        
    async updateFeedback(userId: string, feedbackId: string, feedbackDto: UpdateFeedbackDto) {
        try {

            const existingFeedback = await this.prisma.feedback.findUnique({
                where: {
                    feedbackId: feedbackId,
                    userId: userId,
                },
            });

            if (!existingFeedback) {
                return new NotFoundException(`Feedback with id ${feedbackId} not found.`);
            }
            const feedback = await this.prisma.feedback.update({
                where: {
                    feedbackId: feedbackId,
                    userId: userId,
                },
                data: {
                    ...feedbackDto,
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },
                    replies: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    firstName: true,
                                    lastName: true,
                                    email: true,
                                },
                            },
                            Likes: true,
                        },
                    },
                    Likes: true,
                },
            });
            return feedback;
        } catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }

    async deleteFeedback(userId: string, feedbackId: string) {
        try {
            const existingFeedback = await this.prisma.feedback.findUnique({
                where: {
                    feedbackId: feedbackId,
                    userId: userId,
                },
            });

            if (!existingFeedback) {
                return new NotFoundException(`Feedback with id ${feedbackId} not found.`);
            }
            await this.prisma.feedback.delete({
                where: {
                    feedbackId: feedbackId,
                },
            });
            return { message: 'Feedback deleted successfully.' };
        } catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }
}
