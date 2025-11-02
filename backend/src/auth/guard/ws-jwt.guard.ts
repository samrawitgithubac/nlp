import { CanActivate, ExecutionContext, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Socket } from 'socket.io';

@Injectable()
export class WsJwtGuard implements CanActivate {
  private readonly logger = new Logger(WsJwtGuard.name);

  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client: Socket = context.switchToWs().getClient();
    const token = client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];

    if (!token) {
      this.logger.warn('No JWT token provided in WebSocket connection');
      client.emit('error', { message: 'Authentication failed: No token provided' });
      client.disconnect();
      return false;
    }

    try {
      const payload = this.jwtService.verify(token);
      if (!payload.sub) {
        this.logger.warn('JWT payload missing sub');
        client.emit('error', { message: 'Authentication failed: Invalid token payload' });
        client.disconnect();
        return false;
      }
      client.handshake.auth.user = { id: payload.sub, ...payload }; // Map sub to id
      this.logger.debug(`Authenticated user: ${payload.sub}`);
      return true;
    } catch (error) {
      this.logger.error(`JWT verification failed: ${error.message}`);
      client.emit('error', { message: `Authentication failed: ${error.message}` });
      client.disconnect();
      return false;
    }
  }
}