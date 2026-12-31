import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

/**
 * Operational application error with HTTP status code and optional details.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
}

/**
 * Handles unmatched API routes.
 */
export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

/**
 * Centralized Express error handler.
 */
export function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';
  let details = err.details || null;

  if (err?.code === 'ER_DUP_ENTRY') {
    statusCode = 409;
    message = 'Duplicate record already exists';
  } else if (err?.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Malformed JSON payload';
  }

  const isServerError = statusCode >= 500;

  if (isServerError && env.NODE_ENV !== 'test') {
    logger.error(message, {
      method: req.method,
      path: req.originalUrl,
      statusCode,
      stack: err.stack
    });
  }

  res.status(statusCode).json({
    success: false,
    message: isServerError && env.NODE_ENV === 'production' ? 'Internal server error' : message,
    ...(details ? { details } : {}),
    ...(env.NODE_ENV === 'development' && isServerError ? { stack: err.stack } : {})
  });
}
