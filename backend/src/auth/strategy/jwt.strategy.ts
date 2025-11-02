import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { PrismaService } from "src/prisma/prisma.service";
import { Role } from "../enum";

@Injectable()
export class JwtStrategy extends PassportStrategy(
    Strategy, 'jwt'
) {
    constructor(config: ConfigService, private prisma: PrismaService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: config.get('ACCESS_TOKEN_SECRET'),
        }
        )
    }

    // This method is called after the token is validated
    async validate(payload: {
        sub: string,
        email: string,
        role: string,
    }) {
        if (!payload) {
            throw new UnauthorizedException('Invalid token payload');
        }
        // Find the user by id in the payload after checking the role
        if (Object.values(Role).includes(payload.role as Role)) {
            if (payload.role === Role.institution) {
                const institutionUser = await this.prisma.institution.findUnique({
                    where: {
                        id: payload.sub
                    },
                    include: {
                        role: true,
                    }
                })
                // If user not found, throw an error
                if (!institutionUser) {
                    throw new UnauthorizedException('User not found');
                }
                // If user is found, return the user object without password
                delete institutionUser.password;
                return institutionUser;
            }
            else {
                const personalUser = await this.prisma.user.findUnique({
                    where: {
                        id: payload.sub
                    },
                    include: {
                        role: true,
                        UserMode: {
                            select: {
                                mode: {
                                    select: {
                                        name: true,
                                    }
                                },
                            }, // Include user mode if needed
                        }
                    }
                })

                // If user not found, throw an error
                if (!personalUser) {
                    throw new UnauthorizedException('User not found');
                }
                // If user is found, return the user object without password
                delete personalUser.password;
                return personalUser;

            }

        } else {
            const internalUser = await this.prisma.internalUser.findUnique({
                where: {
                    id: payload.sub
                },
                include: {
                    role: true,
                }
            });
            // If user not found, throw an error
            if (!internalUser) {
                throw new UnauthorizedException('User not found');
            }
            // If user is found, return the user object without password
            delete internalUser.password;
            return internalUser;

        }

    }
}