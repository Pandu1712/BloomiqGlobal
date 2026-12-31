import app from './app.js';
import { env } from './config/env.js';
import { checkDatabaseConnection, closeDatabasePool } from './config/db.js';
import { logger } from './utils/logger.js';

const server = app.listen(env.PORT, async () => {
  logger.info(`BloomIQ Global API listening on port ${env.PORT}`, {
    environment: env.NODE_ENV
  });

  const dbStatus = await checkDatabaseConnection();
  if (dbStatus.connected) {
    logger.info('MySQL connection verified on startup', {
      host: dbStatus.host,
      database: dbStatus.database,
      latencyMs: dbStatus.latencyMs
    });
  } else {
    logger.warn('MySQL not connected on startup (configure server/.env)', {
      host: dbStatus.host,
      database: dbStatus.database,
      reason: dbStatus.message
    });
  }
});

async function shutdown(signal) {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);
  server.close(async () => {
    try {
      await closeDatabasePool();
      logger.info('HTTP server and MySQL pool closed cleanly.');
      process.exit(0);
    } catch (error) {
      logger.error('Error during shutdown', { error: error.message });
      process.exit(1);
    }
  });

  setTimeout(() => {
    logger.error('Forced shutdown after timeout.');
    process.exit(1);
  }, 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Promise Rejection', {
    reason: reason instanceof Error ? reason.message : String(reason)
  });
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
  shutdown('uncaughtException');
});
