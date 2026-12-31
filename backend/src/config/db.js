import mysql from 'mysql2/promise';
import { env } from './env.js';

/**
 * Resolves MySQL pool configuration from DATABASE_URL or manual Hostinger DB_* env vars.
 * Defaults manual host to 127.0.0.1 for Hostinger Node.js + MySQL local socket/TCP compatibility.
 * @param {typeof env} config
 */
export function parseDatabaseConfig(config = env) {
  const baseOptions = {
    connectionLimit: config.DB_CONNECTION_LIMIT,
    waitForConnections: true,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    namedPlaceholders: true
  };

  if (config.DATABASE_URL && config.DATABASE_URL.trim() !== '') {
    const url = new URL(config.DATABASE_URL);
    return {
      ...baseOptions,
      host: url.hostname || '127.0.0.1',
      port: url.port ? Number(url.port) : 3306,
      user: decodeURIComponent(url.username || ''),
      password: decodeURIComponent(url.password || ''),
      database: url.pathname.replace(/^\//, '')
    };
  }

  return {
    ...baseOptions,
    host: config.DB_HOST || '127.0.0.1',
    port: config.DB_PORT,
    database: config.DB_NAME,
    user: config.DB_USER,
    password: config.DB_PASSWORD
  };
}

/**
 * Shared MySQL/MariaDB connection pool.
 */
export const pool = mysql.createPool(parseDatabaseConfig(env));

/**
 * Verifies database connectivity without throwing unhandled rejections.
 * @returns {Promise<{ connected: boolean, host: string, database: string, latencyMs: number, message: string }>}
 */
export async function checkDatabaseConnection() {
  const dbConfig = parseDatabaseConfig(env);
  const startedAt = Date.now();
  try {
    const connection = await pool.getConnection();
    await connection.query('SELECT 1 AS ok');
    connection.release();
    return {
      connected: true,
      host: dbConfig.host,
      database: dbConfig.database,
      latencyMs: Date.now() - startedAt,
      message: 'MySQL connection healthy'
    };
  } catch (error) {
    return {
      connected: false,
      host: dbConfig.host,
      database: dbConfig.database,
      latencyMs: Date.now() - startedAt,
      message: error?.code || error?.message || 'Database connection unavailable'
    };
  }
}

/**
 * Executes a callback inside a MySQL transaction (BEGIN / COMMIT / ROLLBACK).
 * Essential for financial operations, bookings, and multi-table mutations.
 * @template T
 * @param {(connection: import('mysql2/promise').PoolConnection) => Promise<T>} callback
 * @returns {Promise<T>}
 */
export async function withTransaction(callback) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Gracefully closes the MySQL connection pool.
 */
export async function closeDatabasePool() {
  await pool.end();
}
