import { Controller, Post, Get, Body, Param, UseGuards, Query, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { ChatService } from './chat.service';
import { JwtGuard } from '../auth/guard';
import { GetUser } from '../auth/decorator';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiParam, ApiQuery, ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

class InitiateChatDto {
  @ApiProperty({ description: 'ID of the user to start a chat with', example: 'uuid-of-target-user' })
  @IsString()
  @IsNotEmpty()
  targetUserId: string;
}

@ApiTags('Chat')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('chat')
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Post('initiate')
  @ApiOperation({ summary: 'Initiate a 1:1 chat with another user' })
  @ApiResponse({ status: 201, description: 'Conversation started' })
  @ApiResponse({ status: 400, description: 'Invalid input (e.g., missing targetUserId)' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiBody({ type: InitiateChatDto })
  async initiateChat(@GetUser('id') userId: string, @Body() dto: InitiateChatDto) {
    const conversation = await this.chatService.createConversation(userId, dto.targetUserId);
    return {
      conversationId: conversation.id,
      roomId: this.chatService.getRoomId(userId, dto.targetUserId),
    };
  }

  @Get(':conversationId/history')
  @ApiOperation({ summary: 'Get conversation message history' })
  @ApiResponse({ status: 200, description: 'Message history returned' })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'conversationId', description: 'ID of the conversation' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of messages to return' })
  async getHistory(
    @Param('conversationId') conversationId: string,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
  ) {
    return this.chatService.getConversationHistory(conversationId, limit);
  }
}