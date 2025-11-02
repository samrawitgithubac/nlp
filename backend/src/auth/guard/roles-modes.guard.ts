import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role, Mode } from '../enum/auth.enum';
import { IS_PUBLIC_KEY } from '../decorator';
import { MODES_KEY } from '../decorator/modes.decorator';

@Injectable()
export class RoleModeGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {

        // Check if the route is marked as public
        const isPublic = this.reflector.get<boolean>(IS_PUBLIC_KEY, context.getHandler());
        if (isPublic) {
            return true; // Allow access without JWT authentication
        }

        const requiredRoles = this.reflector.getAllAndOverride<Role[]>('roles', [
            context.getHandler(),
            context.getClass(),
        ]);

        const requiredModes = this.reflector.getAllAndOverride<Mode[]>(
            MODES_KEY,
            [context.getHandler(), context.getClass()],
        );

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (requiredRoles && !requiredRoles.includes(user.role.type)) {
            throw new ForbiddenException(`Role ${user.role.type} is not allowed`);
        }

        if (requiredModes) {
            const Modes: string[] =
                user.Mode?.map((um: any) => um?.mode?.name?.trim()?.toLowerCase())
                    .filter((name: string | undefined): name is string => Boolean(name)) // remove undefined/null
                || [];

            if (Modes.length === 0) {
                throw new ForbiddenException('Forbidden request');
            }

            const hasRequiredMode = requiredModes.some(
                mode => Modes.includes(mode.toLowerCase())
            );

            if (!hasRequiredMode) {
                throw new ForbiddenException(`Mode ${Modes.join(', ')} is not allowed`);
            }
        }


        return true;
    }
}