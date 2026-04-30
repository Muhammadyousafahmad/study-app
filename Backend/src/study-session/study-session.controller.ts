import { Controller, Post, Get, Param, Req, UseGuards, Body, Query } from '@nestjs/common';
import { StudySessionService } from './study-session.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('study-session')
export class StudySessionController {
    constructor(private readonly studySessionService: StudySessionService) { }

    @Post('start')
    start(@Req() req, @Body() body: { subjectId?: string }) {
        return this.studySessionService.startSession(req.user.id, body.subjectId);
    }

    @Post('stop/:id')
    stop(@Param('id') id: string) {
        return this.studySessionService.stopSession(id);
    }

    @Get('today')
    today(@Req() req) {
        return this.studySessionService.getTodaySessions(req.user.id);
    }

    @Get('history')
    history(
        @Req() req,
        @Query('from') from?: string,
        @Query('to') to?: string,
        @Query('subjectId') subjectId?: string,
    ) {
        return this.studySessionService.getHistory(req.user.id, from, to, subjectId);
    }

    @Get('test-streak-setup')
    async testSetup(@Req() req) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        yesterday.setHours(0, 0, 0, 0);

        return this.studySessionService.manualSetStreak(req.user.id, 5, yesterday);
    }

    @Get("weekly")
    @UseGuards(JwtAuthGuard)
    weekly(@Req() req) {
        return this.studySessionService.getWeeklyStats(req.user.id);
    }
}