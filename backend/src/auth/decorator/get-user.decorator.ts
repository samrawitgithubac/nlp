
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// This is a custom decorator that will be used to get the user object from the request object.
export const GetUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    if (data){
        return request.user[data];
    } 
    return request.user;
  },
);
