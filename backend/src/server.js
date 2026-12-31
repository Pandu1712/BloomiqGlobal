import app from './app.js';
import { env } from './config/env.js';
import { checkDatabaseConnection, closeDatabasePool } from './config/db.js';
import { logger } from './utils/logger.js';
import { runMigrations } from './migrations/runMigrations.js';
import { seedDatabase } from './migrations/seed.js';
import { AuthModel } from './models/auth.model.js';
import { ROLES, hashPassword } from './utils/authTokens.js';

async function bootstrapDatabaseOnStartup() {
  if (process.env.AUTO_MIGRATE === 'false') return;
  try {
    const applied = await runMigrations();
    await seedDatabase();
    logger.info('Database migrations & seed verified on startup', {
      appliedCount: applied.length
    });

    const adminEmail = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.SUPER_ADMIN_PASSWORD;
    const adminName = process.env.SUPER_ADMIN_NAME?.trim() || 'Super Admin';

    if (adminEmail && adminPassword && adminPassword.length >= 10) {
      const existing = await AuthModel.findUserForAuthByEmail(adminEmail);
      if (!existing) {
        const passwordHash = await hashPassword(adminPassword);
        const created = await AuthModel.createStaffOrAdminAccount({
          fullName: adminName,
          email: adminEmail,
          phone: null,
          passwordHash,
          roleSlug: ROLES.SUPER_ADMIN,
          createdByUserId: null
        });
        logger.info('Super Admin bootstrapped from environment variables', {
          userId: created.id,
          email: adminEmail
        });
      }
    }
  } catch (error) {
    logger.error('Startup database bootstrap failed', { error: error.message });
  }
}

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
    await bootstrapDatabaseOnStartup();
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
