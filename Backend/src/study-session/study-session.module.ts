import { Module } from '@nestjs/common';
import { StudySessionController } from './study-session.controller';
import { StudySessionService } from './study-session.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [StudySessionController],
  providers: [StudySessionService, PrismaService],
})
export class StudySessionModule { }