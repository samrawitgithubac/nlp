import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Socket } from 'socket.io';

@Injectable()
export class ChatService {
  private onlineUsers: Map<string, Socket> = new Map();

  constructor(private prisma: PrismaService) {}

  async registerUser(client: Socket) {
    const user = client.handshake.auth.user;
    if (!user?.id) throw new BadRequestException('User authentication failed');
    this.onlineUsers.set(user.id, client);
  }

  async unregisterUser(client: Socket) {
    const user = client.handshake.auth.user;
    if (!user?.id) return; // Silently skip if user is not authenticated
    this.onlineUsers.delete(user.id);
  }

  getSocket(userId: string): Socket | undefined {
    return this.onlineUsers.get(userId);
  }

  getRoomId(userId1: string, userId2: string): string {
    return `chat_${[userId1, userId2].sort().join('_')}`; // Unique, sorted room ID
  }

  async getRoomIdForConversation(conversationId: string): Promise<string> {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: { users: { select: { userId: true } } },
    });
    if (!conversation) throw new NotFoundException('Conversation not found');
    const userIds = conversation.users.map(u => u.userId);
    return this.getRoomId(userIds[0], userIds[1]);
  }

  async createConversation(userId: string, targetUserId: string) {
    if (!userId || !targetUserId) throw new BadRequestException('User IDs are required');
    if (userId === targetUserId) throw new BadRequestException('Cannot chat with self');
    
    // Check if users exist
    const [user, targetUser] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.user.findUnique({ where: { id: targetUserId } }),
    ]);
    if (!user || !targetUser) throw new NotFoundException('User not found');

    // Check existing conversation
    const existing = await this.prisma.conversation.findFirst({
      where: {
        users: { every: { userId: { in: [userId, targetUserId] } } },
      },
    });
    if (existing) return existing;

    return this.prisma.conversation.create({
      data: {
        users: {
          create: [{ userId }, { userId: targetUserId }],
        },
      },
      include: { users: true },
    });
  }

  async saveMessage(senderId: string, conversationId: string, content: string) {
    if (!content.trim()) throw new BadRequestException('Message content cannot be empty');

    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: { users: { select: { userId: true } } },
    });
    if (!conversation) throw new NotFoundException('Conversation not found');

    const receiverId = conversation.users.find(u => u.userId !== senderId)?.userId;
    if (!receiverId) throw new NotFoundException('Receiver not found');

    return this.prisma.message.create({
      data: {
        content,
        senderId,
        receiverId,
        conversationId,
      },
      include: { sender: { select: { id: true, email: true } }, receiver: { select: { id: true, email: true } } },
    });
  }

  async getUnreadMessages(userId: string) {
    return this.prisma.message.findMany({
      where: { receiverId: userId, isRead: false },
      include: { sender: { select: { id: true, email: true } }, conversation: true },
      orderBy: { createdAt: 'asc' },
    });
  }

  async markMessageAsRead(messageId: string) {
    return this.prisma.message.update({
      where: { id: messageId },
      data: { isRead: true },
    });
  }

  async getConversationHistory(conversationId: string, limit: number = 50) {
    return this.prisma.message.findMany({
      where: { conversationId },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { sender: { select: { id: true, email: true } }, receiver: { select: { id: true, email: true } } },
    });
  }
}