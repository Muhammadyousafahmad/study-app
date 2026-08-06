import { Injectable, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';



@Injectable()

export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
    ) { }

    async register(name: string, email: string, password: string) {
        const hashedPassword = await bcrypt.hash(password, 10);

        try {
            return await this.prisma.user.create({
                data: {
                    name,
                    email,
                    password: hashedPassword,
                },
            });
        } catch (error) {
            if (error?.code === 'P2002') {
                throw new ConflictException('An account with this email already exists');
            }
            throw error;
        }
    }

    async login(email: string, password: string) {
        const user = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!user) throw new Error('User not found');

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) throw new Error('Invalid password');

        const token = this.jwtService.sign({
            userId: user.id,
        });

        return { access_token: token };
    }

    async getProfile(userId: string) {
        return this.prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, name: true, email: true },
        });
    }

    async getFullProfile(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
                profile: true,
            },
        });

        if (!user) throw new NotFoundException('User not found');

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
            profile: user.profile || {
                dailyGoalMin: 120,
                weeklyGoalMin: 600,
                timezone: 'UTC',
                avatar: null,
            },
        };
    }

    async updateProfile(userId: string, data: { name?: string; email?: string }) {
        if (data.email) {
            const existing = await this.prisma.user.findFirst({
                where: { email: data.email, NOT: { id: userId } },
            });
            if (existing) throw new BadRequestException('Email already in use');
        }

        return this.prisma.user.update({
            where: { id: userId },
            data: {
                ...(data.name && { name: data.name }),
                ...(data.email && { email: data.email }),
            },
            select: { id: true, name: true, email: true },
        });
    }

    async changePassword(userId: string, currentPassword: string, newPassword: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) throw new NotFoundException('User not found');

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) throw new BadRequestException('Current password is incorrect');

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await this.prisma.user.update({
            where: { id: userId },
            data: { password: hashedPassword },
        });

        return { message: 'Password updated successfully' };
    }

    async upsertProfile(userId: string, data: { dailyGoalMin?: number; weeklyGoalMin?: number; timezone?: string }) {
        return this.prisma.profile.upsert({
            where: { userId },
            update: {
                ...(data.dailyGoalMin !== undefined && { dailyGoalMin: data.dailyGoalMin }),
                ...(data.weeklyGoalMin !== undefined && { weeklyGoalMin: data.weeklyGoalMin }),
                ...(data.timezone !== undefined && { timezone: data.timezone }),
            },
            create: {
                userId,
                dailyGoalMin: data.dailyGoalMin ?? 120,
                weeklyGoalMin: data.weeklyGoalMin ?? 600,
                timezone: data.timezone ?? 'UTC',
            },
        });
    }

    async deleteAccount(userId: string, password: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) throw new NotFoundException('User not found');

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) throw new BadRequestException('Password is incorrect');

        await this.prisma.user.delete({
            where: { id: userId },
        });

        return { message: 'Account deleted successfully' };
    }
}

