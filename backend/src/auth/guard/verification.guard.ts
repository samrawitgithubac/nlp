import {
    Injectable,
    CanActivate,
    ExecutionContext,
    UnauthorizedException,
  } from '@nestjs/common';// Replace with actual service
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorator';
import { Role } from '../enum';
  
  @Injectable()
  export class VerificationGuard implements CanActivate {
    constructor(private reflector: Reflector) {}
  
    // This method will be called before the route is executed
    async canActivate(context: ExecutionContext): Promise<boolean> {
      
      const isPublic = this.reflector.get<boolean>(IS_PUBLIC_KEY, context.getHandler());
      if (isPublic) {
        return true; // Allow access without JWT authentication
      }
      const request = context.switchToHttp().getRequest();
      const user = request.user; // Assuming authentication middleware adds the user
      if (!user) {
          throw new UnauthorizedException('User not authenticated');
      }
      // check the user's verification status
      if (Object.values(Role).includes(user.role.type as Role)) {
        var error = new Array();
        if (!user.emailVerified && user.email !== '') {
            error.push('Email not verified');
        }
        if (!user.phoneNoVerified && user.phoneNo !== '') {
            error.push('Phone number not verified');
        }
        if (error.length === 2) {
            throw new UnauthorizedException(error.join(', '));
        }
      } 

      return true; // Allow access if verified
    }
  }
  