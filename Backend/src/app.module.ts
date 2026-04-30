import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { StudySessionModule } from './study-session/study-session.module';
import { SubjectsModule } from './subjects/subjects.module';
import { GoalsModule } from './goals/goals.module';


@Module({

  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'yousaf',
      database: 'study-app',
      autoLoadEntities: true,
      synchronize: true, // dev only
    }),

    AuthModule,
    PrismaModule,
    StudySessionModule,
    SubjectsModule,
    GoalsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})

export class AppModule { }
