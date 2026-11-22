import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global ValidationPipe — validates DTOs, strips/forbids invalid fields,
  // and transforms payloads (whitelist + transform + forbidNonWhitelisted).
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      errorHttpStatusCode: 400,
    }),
  );

  // Read the application port from environment configuration (default 3000).
  // IMPORTANT: ConfigService (not process.env) is used, because @nestjs/config
  // loads .env into the ConfigService registry and NOT into process.env.
  const configService = app.get(ConfigService);
  const port = configService.get('PORT', 3000);
  await app.listen(port);
  console.log(`ARMS backend is running on http://localhost:${port}`);
}
void bootstrap();
