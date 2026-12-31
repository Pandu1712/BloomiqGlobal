import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import morgan from 'morgan';
import { env } from './config/env.js';
import apiV1Routes from './routes/index.js';
import seoRoutes from './routes/seo.routes.js';
import { apiLimiter } from './middlewares/rateLimiter.js';
import { csrfProtection } from './middlewares/csrfProtection.js';
import { PaymentsController } from './controllers/payments.controller.js';
import { notFoundHandler, errorHandler } from './middlewares/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDistPath = path.resolve(__dirname, '../../frontend/dist');

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false
    })
  );
  app.use(
    cors({
      origin: env.CLIENT_URL.split(',').map((origin) => origin.trim()),
      credentials: true
    })
  );
  app.use(compression());
  // Raw body preserved for Razorpay HMAC webhook signature verification (server-to-server)
  app.post(
    '/api/v1/payments/webhook',
    express.raw({ type: 'application/json' }),
    PaymentsController.handleWebhook
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  if (env.NODE_ENV !== 'test') {
    app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  }

  app.use('/', seoRoutes);
  app.use('/api/v1', apiLimiter, csrfProtection, apiV1Routes);

  // Explicit API 404 handler so unmatched /api/* routes never fall back to index.html
  app.use('/api', notFoundHandler);

  const shouldServeClient =
    env.SERVE_CLIENT_DIST === 'true' ||
    (env.SERVE_CLIENT_DIST !== 'false' &&
      env.NODE_ENV !== 'test' &&
      fs.existsSync(path.join(frontendDistPath, 'index.html')));

  if (shouldServeClient && fs.existsSync(path.join(frontendDistPath, 'index.html'))) {
    app.use(express.static(frontendDistPath, { maxAge: '7d', index: false }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      return res.sendFile(path.join(frontendDistPath, 'index.html'));
    });
  } else {
    app.get('/', (_req, res) => {
      res.json({
        success: true,
        message: 'BloomIQ Global API is running',
        version: 'v1'
      });
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();
export default app;
