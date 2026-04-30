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
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'yousaf',
      database: process.env.DB_NAME || 'study-app',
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
