import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class RoleService {
    constructor(private prisma: PrismaService) {}

    async getRoles(limit: number = 10, cursor?: string) {
        const roles = await this.prisma.role.findMany({
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
        });
        if (!roles || roles.length === 0) {
            throw new NotFoundException('No roles found');
        }

        // determine if there is a next page
        const nextCursor = roles.length > limit ? roles.pop().id : null;
        return {
            data: roles,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit
            }
        };
    }

    async getRoleById(id: string) {
        const role = await this.prisma.role.findUnique({
            where: { id }
        });
        if (!role) {
            throw new NotFoundException('Role not found');
        }
        return role;
    }

    async getRoleByType(type: string, limit: number = 10, cursor?: string) {
        const roles = await this.prisma.role.findMany({
            where: { 
                type: { contains: type, mode: 'insensitive' }
            },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
        });
        if (!roles || roles.length === 0) {
            throw new NotFoundException('No roles found');
        }

        // determine if there is a next page
        const nextCursor = roles.length > limit ? roles.pop().id : null;
        return {
            data: roles,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit
            }
        };
    }

    async createRole(type: string) {
        const existingRole = await this.prisma.role.findUnique({
            where: { type }
        });
        if (existingRole) {
            throw new ConflictException('Role already exists');
        }
        const role = await this.prisma.role.create({
            data: { type }
        });
        return role;
    }

    async updateRole(id: string, type: string) {
        const role = await this.prisma.role.findUnique({
            where: { id }
        });
        if (!role) {
            throw new NotFoundException('Role not found');
        }

        const existingRole = await this.prisma.role.findUnique({
            where: { type }
        });
        if (existingRole && existingRole.id !== id) {
            throw new ConflictException('Role with this type already exists');
        }

        const updatedRole = await this.prisma.role.update({
            where: { id },
            data: { type }
        });
        return updatedRole;
    }
    
    async deleteRole(id: string) {
        const role = await this.prisma.role.findUnique({
            where: { id }
        });
        if (!role) {
            throw new NotFoundException('Role not found');
        }
        await this.prisma.role.delete({
            where: { id }
        });
        return { message: 'Role deleted successfully' };
    }

}
