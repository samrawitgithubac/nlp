import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { UseGuards, ExecutionContext, Logger } from '@nestjs/common';
import { Socket, Server } from 'socket.io';
import { WsJwtGuard } from '../auth/guard/ws-jwt.guard';
import { ChatService } from './chat.service';
import { ApiTags } from '@nestjs/swagger';
import { Message } from 'twilio/lib/twiml/MessagingResponse';

@ApiTags('Chat (WebSocket)')
@WebSocketGateway({
  cors: { origin: '*' }, // Adjust for production
  namespace: '/chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(ChatGateway.name);
  constructor(
    private chatService: ChatService,
    private readonly wsJwtGuard:WsJwtGuard,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const canActivate = await this.wsJwtGuard.canActivate({
        switchToWs: ()=>({ getClient: ()=>client}),
      } as ExecutionContext);
      if (!canActivate) {
        this.logger.warn(`Connection denied for client: ${client.id}`);
        return
      }
      await this.chatService.registerUser(client);
      client.emit('connected', { message: 'Chat connected' });

      // Send unread messages for offline delivery
      const userId = client.handshake.auth.user.id;
      this.logger.log(client);
      this.logger.log(`User ${userId} connected`);
      const unreadMessages = await this.chatService.getUnreadMessages(userId);
      client.emit('unreadMessages', unreadMessages);
    } catch (error) {
      this.logger.error(`Connection error for ${client.id}: ${error.message}`);
      client.emit('error', {message: error.message || 'Connection failed'});
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    await this.chatService.unregisterUser(client);
    const userId = client.handshake.auth.user?.id;
    if (userId) this.logger.log(`User ${userId} disconnected`);
  }

  @SubscribeMessage('initiateChat')
  @UseGuards(WsJwtGuard)
  async handleInitiateChat(client: Socket, { targetUserId }: { targetUserId: string }) {
    const userId = client.handshake.auth.user.id;
    this.logger.log(`Initiate chat from ${userId} to ${targetUserId}`);
    const roomId = this.chatService.getRoomId(userId, targetUserId);
    try {
      const conversation = await this.chatService.createConversation(userId, targetUserId);
      this.logger.log(`Conversation created: ${conversation.id}`);

      client.join(roomId);
      const targetSocket = this.chatService.getSocket(targetUserId);
      if (targetSocket) {
        targetSocket.join(roomId);
        this.logger.log(`Target user ${targetUserId} joined room ${roomId}`);
      }

      this.server.to(roomId).emit('chatStarted', { conversationId: conversation.id, roomId });
      this.logger.log(`Emitted chatStarted to room ${roomId}`);
      return { conversationId: conversation.id, roomId };
    } catch (error) {
      this.logger.error('Initiate chat error:', error.message);
      client.emit('error', { message: error.message });
    }
  }

  @SubscribeMessage('sendMessage')
  @UseGuards(WsJwtGuard)
  async handleMessage(client: Socket, { conversationId, content }: { conversationId: string; content: string }) {
    const userId = client.handshake.auth.user.id;
    this.logger.log(`Send message from ${userId} in conversation ${conversationId}: ${content}`);
    const message = await this.chatService.saveMessage(userId, conversationId, content);
    const roomId = await this.chatService.getRoomIdForConversation(conversationId);
    this.server.to(roomId).emit('newMessage', message);
    this.logger.log(`Emitted newMessage to room ${roomId}`);
  }

  @SubscribeMessage('typing')
  @UseGuards(WsJwtGuard)
  async handleTyping(client: Socket, { conversationId, isTyping }: { conversationId: string; isTyping: boolean }) {
    const roomId = await this.chatService.getRoomIdForConversation(conversationId);
    client.to(roomId).emit('userTyping', { userId: client.handshake.auth.user.id, isTyping });
    this.logger.log(`Emitted userTyping in room ${roomId}`);
  }

  @SubscribeMessage('markAsRead')
  @UseGuards(WsJwtGuard)
  async handleMarkAsRead(client: Socket, { messageId }: { messageId: string }) {
    await this.chatService.markMessageAsRead(messageId);
    const roomId = await this.chatService.getRoomIdForConversation(messageId);
    this.server.to(roomId).emit('messageRead', { messageId });
    this.logger.log(`Emitted messageRead in room ${roomId}`);
  }
}