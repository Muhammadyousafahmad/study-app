import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  try {
    console.log('Starting application...');
    console.log('PORT:', process.env.PORT || 3000);
    console.log('DATABASE_URL set:', !!process.env.DATABASE_URL);
    console.log('JWT_SECRET set:', !!process.env.JWT_SECRET);

    const app = await NestFactory.create(AppModule, {
      logger: ['error', 'warn', 'log', 'debug', 'verbose'],
    });
    app.enableCors();

    const port = process.env.PORT || 3000;
    // Use '0.0.0.0' to allow external connections in Docker
    await app.listen(port, '0.0.0.0');
    console.log(`Application running on port ${port}`);
  } catch (error) {
    console.error('Failed to start application:', error);
    process.exit(1);
  }
}
bootstrap();