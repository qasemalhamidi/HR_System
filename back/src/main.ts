import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const cfg = app.get(ConfigService);
  app.setGlobalPrefix('api');
  app.enableCors({ origin: cfg.get<string>('CORS_ORIGIN', 'http://localhost:4200').split(',') });
  const port = Number(cfg.get('PORT', 3000));
  await app.listen(port);
  console.log(`HR API running on http://localhost:${port}/api`);
}
bootstrap();
