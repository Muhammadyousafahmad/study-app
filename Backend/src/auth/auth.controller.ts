import { Controller, Post, Put, Delete, Body, Get, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth') // base route: /auth
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post('register')
    register(@Body() body: any) {
        return this.authService.register(
            body.name,
            body.email,
            body.password,
        );
    }

    @Post('login')
    login(@Body() body: any) {
        return this.authService.login(
            body.email,
            body.password,
        );
    }

    @UseGuards(JwtAuthGuard)
    @Get('me')
    getProfile(@Req() req) {
        return this.authService.getProfile(req.user.id);
    }

    @UseGuards(JwtAuthGuard)
    @Get('profile')
    getFullProfile(@Req() req) {
        return this.authService.getFullProfile(req.user.id);
    }

    @UseGuards(JwtAuthGuard)
    @Put('profile')
    updateProfile(@Req() req, @Body() body: { name?: string; email?: string }) {
        return this.authService.updateProfile(req.user.id, body);
    }

    @UseGuards(JwtAuthGuard)
    @Put('password')
    changePassword(@Req() req, @Body() body: { currentPassword: string; newPassword: string }) {
        return this.authService.changePassword(req.user.id, body.currentPassword, body.newPassword);
    }

    @UseGuards(JwtAuthGuard)
    @Put('preferences')
    updatePreferences(@Req() req, @Body() body: { dailyGoalMin?: number; weeklyGoalMin?: number; timezone?: string }) {
        return this.authService.upsertProfile(req.user.id, body);
    }

    @UseGuards(JwtAuthGuard)
    @Delete('account')
    deleteAccount(@Req() req, @Body() body: { password: string }) {
        return this.authService.deleteAccount(req.user.id, body.password);
    }
}
