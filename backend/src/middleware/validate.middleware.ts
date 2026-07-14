import { NextFunction, Request, Response } from 'express';
import { ZodError, ZodTypeAny } from 'zod';
import { ApiError } from '../utils/apiError';

/**
 * Validates req.body / req.query / req.params against the given Zod schemas.
 * Schemas may be a plain ZodObject or a ZodEffects (e.g. from `.refine()`),
 * so we type them as ZodTypeAny rather than AnyZodObject.
 * Usage: validate({ body: createUserSchema, params: idParamSchema })
 */
export const validate =
  (schemas: { body?: ZodTypeAny; query?: ZodTypeAny; params?: ZodTypeAny }) =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      if (schemas.body) req.body = schemas.body.parse(req.body);
      if (schemas.query) req.query = schemas.query.parse(req.query) as any;
      if (schemas.params) req.params = schemas.params.parse(req.params) as any;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        return next(
          ApiError.badRequest(
            'Validation failed',
            err.errors.map((e) => ({ path: e.path.join('.'), message: e.message }))
          )
        );
      }
      next(err);
    }
  };
