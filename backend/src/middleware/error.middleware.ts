import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/apiError';
import { Prisma } from '@prisma/client';

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    statusCode: 404,
    errorCode: 'NOT_FOUND',
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler = (err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      statusCode: err.statusCode,
      errorCode: err.errorCode,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        statusCode: 409,
        errorCode: 'CONFLICT',
        message: 'A record with this value already exists',
        details: err.meta,
      });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({
        statusCode: 404,
        errorCode: 'NOT_FOUND',
        message: 'Record not found',
      });
    }
  }

  // eslint-disable-next-line no-console
  console.error(err);
  return res.status(500).json({
    statusCode: 500,
    errorCode: 'INTERNAL_ERROR',
    message: 'Something went wrong',
  });
};
