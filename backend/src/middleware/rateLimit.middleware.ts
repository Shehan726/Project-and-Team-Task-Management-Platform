import rateLimit from 'express-rate-limit';

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    statusCode: 429,
    errorCode: 'TOO_MANY_REQUESTS',
    message: 'Too many auth requests, please try again later',
  },
});
