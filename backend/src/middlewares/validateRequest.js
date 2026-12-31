import { AppError } from './errorHandler.js';

/**
 * Validates req.body, req.query, and/or req.params against Zod schemas.
 * @param {{ body?: import('zod').ZodTypeAny, query?: import('zod').ZodTypeAny, params?: import('zod').ZodTypeAny }} schemas
 */
export function validateRequest(schemas = {}) {
  return (req, _res, next) => {
    const errors = {};

    for (const part of ['params', 'query', 'body']) {
      if (!schemas[part]) continue;
      const result = schemas[part].safeParse(req[part]);
      if (!result.success) {
        errors[part] = result.error.flatten().fieldErrors;
      } else {
        req[part] = result.data;
      }
    }

    if (Object.keys(errors).length > 0) {
      return next(new AppError('Validation failed', 400, errors));
    }

    return next();
  };
}
