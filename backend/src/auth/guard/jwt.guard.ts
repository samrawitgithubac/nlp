import { Injectable, ExecutionContext} from '@nestjs/common';
import { AuthGuard } from "@nestjs/passport"
import { IS_PUBLIC_KEY } from "../decorator/public.decorator";
import { Observable } from 'rxjs';
import { Reflector } from '@nestjs/core';

@Injectable()
export class JwtGuard extends AuthGuard('jwt'){
    constructor(private reflector: Reflector){
        super();
    }

    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
        // Check if the route is marked as public
        const isPublic = this.reflector.get<boolean>(IS_PUBLIC_KEY, context.getHandler());
        if (isPublic) {
          return true; // Allow access without JWT authentication
        }
    
        return super.canActivate(context);
    }
}