import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GoalsService {
    constructor(private prisma: PrismaService) { }

    // ─── Create a new goal ───
    async create(userId: string, data: { type: string; targetMin: number; subjectId?: string }) {
        const now = new Date();
        const date = data.type === 'daily'
            ? new Date(now.getFullYear(), now.getMonth(), now.getDate())
            : this.getStartOfWeek(now);

        return this.prisma.goal.create({
            data: {
                userId,
                type: data.type,
                targetMin: data.targetMin,
                subjectId: data.subjectId || null,
                date,
            },
        });
    }

    // ─── Get all goals for user (active period) ───
    async findAll(userId: string) {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekStart = this.getStartOfWeek(now);

        const goals = await this.prisma.goal.findMany({
            where: {
                userId,
                OR: [
                    { type: 'daily', date: { gte: todayStart } },
                    { type: 'weekly', date: { gte: weekStart } },
                ],
            },
            include: { subject: true },
            orderBy: { createdAt: 'desc' },
        });

        // Calculate achieved minutes from actual sessions
        const enrichedGoals = await Promise.all(
            goals.map(async (goal) => {
                const achievedMin = await this.calculateAchieved(userId, goal.type, goal.date, goal.subjectId);
                const isCompleted = achievedMin >= goal.targetMin;

                if (goal.achievedMin !== achievedMin || goal.isCompleted !== isCompleted) {
                    await this.prisma.goal.update({
                        where: { id: goal.id },
                        data: { achievedMin, isCompleted },
                    });
                }

                return { ...goal, achievedMin, isCompleted };
            })
        );

        return enrichedGoals;
    }

    // ─── Get all goals (history) ───
    async getHistory(userId: string) {
        return this.prisma.goal.findMany({
            where: { userId },
            include: { subject: true },
            orderBy: { date: 'desc' },
            take: 30,
        });
    }

    async update(id: string, data: { targetMin?: number }) {
        return this.prisma.goal.update({
            where: { id },
            data: { targetMin: data.targetMin },
        });
    }

    async delete(id: string) {
        return this.prisma.goal.delete({ where: { id } });
    }

    // ─── Summary: progress overview ───
    async getSummary(userId: string) {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekStart = this.getStartOfWeek(now);

        const dailyGoals = await this.prisma.goal.findMany({
            where: { userId, type: 'daily', date: { gte: todayStart } },
            include: { subject: true }
        });

        const weeklyGoals = await this.prisma.goal.findMany({
            where: { userId, type: 'weekly', date: { gte: weekStart } },
            include: { subject: true }
        });

        const todaySessions = await this.prisma.studySession.findMany({
            where: { userId, startTime: { gte: todayStart }, duration: { not: null } },
        });
        const todayMinutes = todaySessions.reduce((sum, s) => sum + (s.duration || 0), 0);

        const weekSessions = await this.prisma.studySession.findMany({
            where: { userId, startTime: { gte: weekStart }, duration: { not: null } },
        });
        const weekMinutes = weekSessions.reduce((sum, s) => sum + (s.duration || 0), 0);

        const enrich = async (g: any) => {
            const achieved = await this.calculateAchieved(userId, g.type, g.date, g.subjectId);
            return {
                ...g,
                achievedMin: achieved,
                isCompleted: achieved >= g.targetMin,
                progress: Math.min(100, Math.round((achieved / g.targetMin) * 100)),
            };
        };

        const enrichedDaily = await Promise.all(dailyGoals.map(enrich));
        const enrichedWeekly = await Promise.all(weeklyGoals.map(enrich));

        const totalCompleted = await this.prisma.goal.count({
            where: { userId, isCompleted: true },
        });

        return {
            daily: enrichedDaily,
            weekly: enrichedWeekly,
            todayMinutes,
            weekMinutes,
            totalCompleted,
            totalGoals: dailyGoals.length + weeklyGoals.length,
        };
    }

    private async calculateAchieved(userId: string, type: string, date: Date, subjectId?: string | null): Promise<number> {
        let startDate: Date;
        let endDate: Date;

        if (type === 'daily') {
            startDate = new Date(date);
            endDate = new Date(date);
            endDate.setDate(endDate.getDate() + 1);
        } else {
            startDate = new Date(date);
            endDate = new Date(date);
            endDate.setDate(endDate.getDate() + 7);
        }

        const sessions = await this.prisma.studySession.findMany({
            where: {
                userId,
                subjectId: subjectId || undefined, // If subjectId is null/undefined, matches everything
                startTime: { gte: startDate, lt: endDate },
                duration: { not: null },
            },
        });

        return sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
    }

    private getStartOfWeek(date: Date): Date {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        return new Date(d.getFullYear(), d.getMonth(), diff);
    }
}
