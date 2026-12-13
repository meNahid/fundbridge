import app from './app.js';
import { env } from './config/env.js';
import prisma from './config/prisma.js';

const server = app.listen(env.port, () => {
  console.log(`[FundBridge] API listening on http://localhost:${env.port}/api/v1 (${env.nodeEnv})`);
  console.log('[FundBridge] Academic prototype — all investments and transactions are simulated.');
});

async function shutdown(signal) {
  console.log(`[FundBridge] ${signal} received, shutting down...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
