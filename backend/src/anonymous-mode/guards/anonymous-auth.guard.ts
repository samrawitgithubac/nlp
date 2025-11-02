import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AnonymousAuthService } from '../anonymous-auth.service';

@Injectable()
export class AnonymousAuthGuard implements CanActivate {
  constructor(private readonly anonymousAuthService: AnonymousAuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Anonymous token not provided');
    }

    try {
      const payload =
        await this.anonymousAuthService.verifyAnonymousToken(token);

      // Attach session info to request
      request.sessionId = payload.sub;
      request.anonymousPayload = payload;

      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid anonymous token');
    }
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
