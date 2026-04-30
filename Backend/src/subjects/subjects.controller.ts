import { Controller, Post, Get, Body, Req, UseGuards, Param, Delete } from '@nestjs/common';
import { SubjectsService } from './subjects.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('subjects')
export class SubjectsController {
    constructor(private readonly subjectsService: SubjectsService) { }

    @Post()
    create(@Req() req, @Body() body: { name: string; color?: string; icon?: string }) {
        return this.subjectsService.create(req.user.id, body.name, body.color, body.icon);
    }

    @Get()
    findAll(@Req() req) {
        return this.subjectsService.findAll(req.user.id);
    }

    @Get('stats')
    getStats(@Req() req) {
        return this.subjectsService.getStats(req.user.id);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.subjectsService.findOne(id);
    }

    @Delete(':id')
    delete(@Param('id') id: string) {
        return this.subjectsService.delete(id);
    }
}
