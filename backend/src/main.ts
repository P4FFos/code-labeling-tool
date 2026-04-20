import 'dotenv/config';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

// main function to start the system
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));

  // Enable CORS to allow frontend requests from different origin
  app.enableCors({
    origin: /^http:\/\/localhost(:\d+)?$/, // Accept localhost on any port
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // set global api prefix
  app.setGlobalPrefix('api');

  // configure port and listen
  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`Backend listening on port ${port}`);
}

bootstrap().catch((error: unknown) => {
  console.error('Error: ', error);
  process.exit(1);
});