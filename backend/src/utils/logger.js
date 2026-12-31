import { env } from '../config/env.js';

const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const currentLevel = LEVELS[env.LOG_LEVEL] ?? LEVELS.info;

function formatEntry(level, message, meta = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    service: 'bloomiq-global-server',
    environment: env.NODE_ENV,
    message,
    ...meta
  };

  if (env.NODE_ENV === 'production') {
    return JSON.stringify(entry);
  }

  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
  return `[${entry.timestamp}] ${level.toUpperCase()}: ${message}${metaStr}`;
}

export const logger = {
  error(message, meta) {
    if (currentLevel >= LEVELS.error) console.error(formatEntry('error', message, meta));
  },
  warn(message, meta) {
    if (currentLevel >= LEVELS.warn) console.warn(formatEntry('warn', message, meta));
  },
  info(message, meta) {
    if (currentLevel >= LEVELS.info) console.log(formatEntry('info', message, meta));
  },
  debug(message, meta) {
    if (currentLevel >= LEVELS.debug) console.log(formatEntry('debug', message, meta));
  }
};
