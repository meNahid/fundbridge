import prisma from '../config/prisma.js';

/**
 * Write an audit record. Auditing must never break the primary operation,
 * so failures are logged and swallowed.
 */
export async function recordAudit({ actorId = null, action, targetType, targetId = null, outcome = 'SUCCESS', metadata = null, req = null }) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId,
        action,
        targetType,
        targetId: targetId === null ? null : String(targetId),
        outcome,
        metadata: metadata ?? undefined,
        ipAddress: req?.ip?.slice(0, 60) ?? null,
      },
    });
  } catch (error) {
    console.error('[audit] failed to record event', action, error.message);
  }
}

export default recordAudit;
