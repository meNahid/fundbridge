import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const shared = {
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.nodeEnv === 'test',
  message: { success: false, message: 'Too many requests. Please wait and try again.', errors: [] },
};

/** Tight limit for login/registration. */
export const authLimiter = rateLimit({ ...shared, windowMs: 15 * 60 * 1000, max: 20 });

/** General API limit. */
export const apiLimiter = rateLimit({ ...shared, windowMs: 60 * 1000, max: 300 });

/** AI endpoints are more expensive. */
export const aiLimiter = rateLimit({ ...shared, windowMs: 60 * 1000, max: 20 });

/** File uploads. */
export const uploadLimiter = rateLimit({ ...shared, windowMs: 60 * 1000, max: 20 });
