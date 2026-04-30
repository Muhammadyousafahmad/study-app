import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();

  const port = process.env.PORT || 3000;
  // Use '0.0.0.0' to allow external connections in Docker
  await app.listen(port, '0.0.0.0');
}
bootstrap();