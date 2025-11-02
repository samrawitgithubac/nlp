import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from 'src/auth/decorator';
import { PrismaService } from 'src/prisma/prisma.service';
@Injectable()
export class FertilityTrackingTypeGuard implements CanActivate {
    constructor(private reflector: Reflector, private prisma: PrismaService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {

        // Check if the route is marked as public
        const isPublic = this.reflector.get<boolean>(IS_PUBLIC_KEY, context.getHandler());
        if (isPublic) {
            return true; // Allow access without JWT authentication
        }

        const requiredtype = this.reflector.getAllAndOverride<string>('type', [
            context.getHandler(),
            context.getClass(),
        ]);

        const request = context.switchToHttp().getRequest();
        const user = request.user;
        console.log('user', user);
        const userFertilityTrackingType = await this.prisma.userFertilityTrackingType.findUnique({
            where: { userId: user.id },
            include: {
                method: true,
            }
        });

        if (requiredtype && !requiredtype.includes(userFertilityTrackingType?.method?.name?.trim()?.toLowerCase())) {
            throw new ForbiddenException(`Fertility tracking type ${userFertilityTrackingType?.method?.name} is not allowed`);
        }


        return true;
    }
}