import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

/** Validate request parts against Zod schemas. Errors use the shared error envelope. */
export const validate = (schemas) => (req, res, next) => {
  try {
    for (const part of ['body', 'query', 'params']) {
      if (!schemas[part]) continue;
      const result = schemas[part].safeParse(req[part]);
      if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
          field: issue.path.join('.') || part,
          message: issue.message,
        }));
        throw ApiError.unprocessable('Please correct the highlighted fields.', errors);
      }
      // Express 4: req.query is writable; assign parsed/coerced values.
      req[part] = result.data;
    }
    return next();
  } catch (error) {
    return next(error);
  }
};

export default validate;

export function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

/** Central error handler. Never leaks stack traces or database internals. */
export function errorHandler(err, req, res, _next) {
  let statusCode = 500;
  let message = 'Something went wrong. Please try again.';
  let errors = [];

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors ?? [];
  } else if (err instanceof ZodError) {
    statusCode = 422;
    message = 'Validation failed.';
    errors = err.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      statusCode = 409;
      message = 'A record with the same unique value already exists.';
      const target = Array.isArray(err.meta?.target) ? err.meta.target : [];
      if (target.length) errors = [{ field: target.join(','), message: 'Must be unique.' }];
    } else if (err.code === 'P2025') {
      statusCode = 404;
      message = 'The requested record was not found.';
    } else if (err.code === 'P2003') {
      statusCode = 400;
      message = 'Related record is missing or still in use.';
    }
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = 'Invalid data supplied to the database layer.';
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Request body is not valid JSON.';
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large.' : `Upload error: ${err.message}`;
  }

  if (statusCode >= 500) console.error('[error]', err);
  const body = { success: false, message, errors };
  if (!env.isProd && statusCode >= 500 && err.stack) body.stack = err.stack.split('\n').slice(0, 4);
  return res.status(statusCode).json(body);
}
