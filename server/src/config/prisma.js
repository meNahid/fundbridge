import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

// One shared Prisma client for the process.
export const prisma = new PrismaClient({
  log: env.isProd ? ['error'] : ['warn', 'error'],
});

export default prisma;
