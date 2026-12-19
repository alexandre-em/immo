import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { IncomingMessage, ServerResponse } from 'http';
import helmet from 'helmet';
import { AppModule } from './app.module';

type RequestHandler = (req: IncomingMessage, res: ServerResponse) => void;

let cachedHandlerPromise: Promise<RequestHandler> | undefined;

async function createApp(): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule);
  app.use(helmet());
  app.enableCors({
    origin: process.env.CORS_ORIGINS
      ? process.env.CORS_ORIGINS.split(',').map((o) => o.trim())
      : false,
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  return app;
}

async function getHandler(): Promise<RequestHandler> {
  if (!cachedHandlerPromise) {
    cachedHandlerPromise = (async () => {
      const app = await createApp();
      await app.init();
      return app.getHttpAdapter().getInstance() as RequestHandler;
    })();
  }
  return cachedHandlerPromise;
}

/**
 * Vercel serverless entrypoint delegating requests to the NestJS Express adapter.
 */
export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const requestHandler = await getHandler();
  requestHandler(req, res);
}

if (!process.env.VERCEL) {
  void createApp().then((app) => app.listen(process.env.PORT ?? 3000));
}
