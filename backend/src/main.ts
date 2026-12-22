import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

const app = await NestFactory.create(AppModule);
const configService = app.get(ConfigService);

app.setGlobalPrefix('api');
app.enableCors({ origin: configService.getOrThrow<string>('FRONTEND_URL') });
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
);

await app.listen(process.env.PORT ?? 3000);
