import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';

export function signToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

function readBearer(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

async function loadUser(req, res, next, required) {
  const token = readBearer(req);
  if (!token) {
    if (!required) return next();
    return next(ApiError.unauthorized('Authentication required. Please sign in.'));
  }
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await prisma.user.findUnique({
      where: { id: Number(payload.sub) },
      select: { id: true, name: true, email: true, role: true, status: true, locale: true },
    });
    if (!user) return next(ApiError.unauthorized('Account no longer exists.'));
    if (user.status === 'SUSPENDED') return next(ApiError.forbidden('This account is suspended.'));
    req.user = user;
    return next();
  } catch {
    return next(ApiError.unauthorized('Invalid or expired session. Please sign in again.'));
  }
}

/** Require a valid JWT. Attaches req.user. */
export const authenticate = (req, res, next) => loadUser(req, res, next, true);

/** Attach req.user when a valid token is present, but never block. */
export const optionalAuth = (req, res, next) => loadUser(req, res, next, false);

/** Role-based access control. Always enforced on the server. */
export const authorize = (...roles) => (req, res, next) => {
  if (!req.user) return next(ApiError.unauthorized('Authentication required.'));
  if (!roles.includes(req.user.role)) return next(ApiError.forbidden('Your role does not allow this action.'));
  return next();
};
