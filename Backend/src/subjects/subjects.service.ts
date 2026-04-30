import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SubjectsService {
    constructor(private prisma: PrismaService) { }

    async create(userId: string, name: string, color?: string, icon?: string) {
        return this.prisma.subject.create({
            data: {
                userId,
                name,
                color: color || '#10b981',
                icon: icon || 'book',
            },
        });
    }

    async findAll(userId: string) {
        return this.prisma.subject.findMany({
            where: { userId },
            include: {
                _count: {
                    select: { sessions: true },
                },
            },
        });
    }

    async findOne(id: string) {
        return this.prisma.subject.findUnique({
            where: { id },
            include: {
                sessions: {
                    orderBy: { startTime: 'desc' },
                    take: 10
                }
            }
        });
    }

    async getStats(userId: string) {
        const subjects = await this.prisma.subject.findMany({
            where: { userId },
            include: {
                sessions: {
                    select: {
                        duration: true,
                    },
                },
            },
        });

        return subjects.map((subject) => {
            const totalMinutes = subject.sessions.reduce(
                (sum, session) => sum + (session.duration || 0),
                0,
            );
            return {
                id: subject.id,
                name: subject.name,
                color: subject.color,
                icon: subject.icon,
                totalMinutes,
                sessionCount: subject.sessions.length,
            };
        });
    }

    async delete(id: string) {
        return this.prisma.subject.delete({
            where: { id },
        });
    }
}
