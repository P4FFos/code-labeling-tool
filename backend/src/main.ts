import 'dotenv/config';
import 'reflect-metadata';
import express from 'express';
import { AppDataSource } from './config/database.config.js';

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ status: "ok", service: "backend" });
});

async function startServer() {
  await AppDataSource.initialize();
  console.log('PostgreSQL connected');

  app.listen(port, () => {
    console.log(`Backend listening on port ${port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error('Failed to start backend', error);
  process.exit(1);
});
