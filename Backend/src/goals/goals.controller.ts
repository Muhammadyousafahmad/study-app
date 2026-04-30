import { Controller, Post, Get, Put, Delete, Body, Req, Param, UseGuards } from '@nestjs/common';
import { GoalsService } from './goals.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('goals')
export class GoalsController {
    constructor(private readonly goalsService: GoalsService) { }

    @Post()
    create(@Req() req, @Body() body: { type: string; targetMin: number; subjectId?: string }) {
        return this.goalsService.create(req.user.id, body);
    }

    @Get()
    findAll(@Req() req) {
        return this.goalsService.findAll(req.user.id);
    }

    @Get('summary')
    getSummary(@Req() req) {
        return this.goalsService.getSummary(req.user.id);
    }

    @Get('history')
    getHistory(@Req() req) {
        return this.goalsService.getHistory(req.user.id);
    }

    @Put(':id')
    update(@Param('id') id: string, @Body() body: { targetMin?: number }) {
        return this.goalsService.update(id, body);
    }

    @Delete(':id')
    delete(@Param('id') id: string) {
        return this.goalsService.delete(id);
    }
}
