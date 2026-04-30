import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StudySessionService {
    constructor(private prisma: PrismaService) { }

    async startSession(userId: string, subjectId?: string) {
        return this.prisma.studySession.create({
            data: {
                userId,
                subjectId,
                startTime: new Date(),
            },
        });
    }

    async stopSession(sessionId: string) {
        const session = await this.prisma.studySession.findUnique({
            where: { id: sessionId },
        });

        if (!session || session.endTime) {
            throw new Error('Invalid session');
        }

        const endTime = new Date();

        const duration = Math.floor(
            (endTime.getTime() - session.startTime.getTime()) / 60000,
        );

        const updatedSession = await this.prisma.studySession.update({
            where: { id: sessionId },
            data: {
                endTime,
                duration,
            },
        });

        await this.updateStreak(session.userId);

        return updatedSession;
    }

    private async updateStreak(userId: string) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        const streak = await this.prisma.streak.findUnique({
            where: { userId },
        });

        if (!streak) {
            // New streak record
            return this.prisma.streak.create({
                data: {
                    userId,
                    currentStreak: 1,
                    longestStreak: 1,
                    lastActiveDate: today,
                },
            });
        }

        const lastActive = streak.lastActiveDate ? new Date(streak.lastActiveDate) : null;
        if (lastActive) {
            lastActive.setHours(0, 0, 0, 0);
        }

        if (lastActive && lastActive.getTime() === today.getTime()) {
            // Already active today, do nothing
            return streak;
        }

        let newStreakCount = 1;
        if (lastActive && lastActive.getTime() === yesterday.getTime()) {
            // Continuous streak
            newStreakCount = streak.currentStreak + 1;
        }

        const newLongestStreak = Math.max(streak.longestStreak, newStreakCount);

        return this.prisma.streak.update({
            where: { userId },
            data: {
                currentStreak: newStreakCount,
                longestStreak: newLongestStreak,
                lastActiveDate: today,
            },
        });
    }

    async getTodaySessions(userId: string) {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const sessions = await this.prisma.studySession.findMany({
            where: {
                userId,
                startTime: {
                    gte: startOfDay,
                },
            },
        });

        const totalMinutes = sessions.reduce(
            (sum, s) => sum + (s.duration || 0),
            0,
        );

        const subjects = await this.prisma.subject.findMany({
            where: { userId }
        });

        const subjectStats = subjects.map(subject => {
            const subjectSessions = sessions.filter(s => s.subjectId === subject.id);
            const minutes = subjectSessions.reduce((sum, s) => sum + (s.duration || 0), 0);
            return {
                name: subject.name,
                minutes,
                color: subject.color
            };
        });

        const streak = await this.prisma.streak.findUnique({
            where: { userId },
        });

        return {
            sessions,
            totalMinutes,
            subjectStats,
            streak: streak?.currentStreak || 0
        };
    }


    async manualSetStreak(userId: string, count: number, date: Date) {
        return this.prisma.streak.upsert({
            where: { userId },
            update: { currentStreak: count, lastActiveDate: date },
            create: { userId, currentStreak: count, lastActiveDate: date }
        });
    }

    async getWeeklyStats(userId: string) {
        const now = new Date();
        const startOfWeek = new Date();

        startOfWeek.setDate(now.getDate() - 6);
        startOfWeek.setHours(0, 0, 0, 0);

        const sessions = await this.prisma.studySession.findMany({
            where: {
                userId,
                startTime: {
                    gte: startOfWeek,
                },
            },
        });

        // Create 7-day map
        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        const result = Array(7).fill(0);

        // Group by day for the main chart
        sessions.forEach((s) => {
            if (!s.duration) return;
            const day = new Date(s.startTime).getDay();
            result[day] += s.duration;
        });

        // Group by subject for the breakdown
        const subjects = await this.prisma.subject.findMany({
            where: { userId }
        });

        const subjectBreakdown = subjects.map(subject => {
            const mins = sessions
                .filter(s => s.subjectId === subject.id)
                .reduce((sum, s) => sum + (s.duration || 0), 0);
            return {
                name: subject.name,
                minutes: mins,
                color: subject.color
            };
        });

        return {
            labels: days,
            data: result,
            subjectBreakdown
        };
    }

    async getHistory(userId: string, from?: string, to?: string, subjectId?: string) {
        const where: any = {
            userId,
            endTime: { not: null },
        };

        if (from || to) {
            where.startTime = {};
            if (from) where.startTime.gte = new Date(from);
            if (to) {
                const toDate = new Date(to);
                toDate.setHours(23, 59, 59, 999);
                where.startTime.lte = toDate;
            }
        }

        if (subjectId) {
            where.subjectId = subjectId;
        }

        const sessions = await this.prisma.studySession.findMany({
            where,
            include: {
                subject: { select: { name: true, color: true } },
            },
            orderBy: { startTime: 'desc' },
        });

        const totalSessions = sessions.length;
        const totalMinutes = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
        const avgMinutes = totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0;
        const longestSession = sessions.reduce((max, s) => Math.max(max, s.duration || 0), 0);

        // Most productive day of the week
        const dayTotals: Record<string, number> = {};
        const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        sessions.forEach(s => {
            const dayName = dayNames[new Date(s.startTime).getDay()];
            dayTotals[dayName] = (dayTotals[dayName] || 0) + (s.duration || 0);
        });
        const mostProductiveDay = Object.entries(dayTotals).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";

        return {
            sessions,
            stats: {
                totalSessions,
                totalMinutes,
                avgMinutes,
                longestSession,
                mostProductiveDay,
            },
        };
    }
}