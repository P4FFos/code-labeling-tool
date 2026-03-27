import 'dotenv/config';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

// main function to start the system
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`Backend listening on port ${port}`);
}

bootstrap().catch((error: unknown) => {
  console.error('Error: ', error);
  process.exit(1);
});