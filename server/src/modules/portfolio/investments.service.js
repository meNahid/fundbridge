import { Prisma } from '@prisma/client';
import prisma from '../../config/prisma.js';
import ApiError from '../../utils/ApiError.js';
import { num } from '../../utils/finance.js';
import { latestNavMap } from '../../utils/nav.js';

const requestInclude = { fund: { select: { id: true, name: true, code: true, category: true, minInvestment: true } } };

/** Validate a simulated fund investment request against fund rules (pure). */
export function validateInvestment(amount, fund) {
  const value = num(amount);
  if (value === null || value <= 0) return 'Enter an amount greater than zero.';
  if (fund.status !== 'ACTIVE') return 'This fund is not open for investment requests.';
  const min = num(fund.minInvestment);
  if (min !== null && value < min) return `Minimum investment for this fund is ${min}.`;
  return null;
}

export async function createInvestmentRequest(user, { fundId, amount, type = 'LUMP_SUM', requestKey, note }) {
  const existing = await prisma.investmentRequest.findUnique({ where: { requestKey }, include: requestInclude });
  if (existing) {
    if (existing.userId !== user.id) throw ApiError.conflict('This request key is already in use.');
    return { request: existing, duplicate: true };
  }

  const fund = await prisma.fund.findUnique({ where: { id: fundId } });
  if (!fund) throw ApiError.notFound('Fund not found.');
  const error = validateInvestment(amount, fund);
  if (error) throw ApiError.badRequest(error);

  const navMap = await latestNavMap([fundId]);
  const nav = navMap.get(fundId);

  try {
    const request = await prisma.$transaction(async (tx) => {
      const value = new Prisma.Decimal(Number(amount).toFixed(2));
      const created = await tx.investmentRequest.create({
        data: {
          userId: user.id,
          fundId,
          type,
          amount: value,
          requestKey,
          note: note ?? null,
          navAtRequest: nav ? new Prisma.Decimal(nav.nav) : null,
          status: 'PENDING',
        },
        include: requestInclude,
      });
      await tx.transactionEvent.create({
        data: {
          userId: user.id,
          type: 'INVESTMENT_REQUEST',
          referenceType: 'InvestmentRequest',
          referenceId: created.id,
          amount: value,
          description: `Simulated investment request for ${fund.name}`,
        },
      });
      return created;
    });
    return { request, duplicate: false };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      const stored = await prisma.investmentRequest.findUnique({ where: { requestKey }, include: requestInclude });
      if (stored && stored.userId === user.id) return { request: stored, duplicate: true };
      throw ApiError.conflict('This request key is already in use.');
    }
    throw err;
  }
}

export async function listMyRequests(user) {
  const requests = await prisma.investmentRequest.findMany({
    where: { userId: user.id },
    include: requestInclude,
    orderBy: { createdAt: 'desc' },
  });
  const summary = requests.reduce(
    (acc, r) => {
      const amount = num(r.amount) || 0;
      if (r.status === 'PENDING') { acc.pendingCount += 1; acc.pendingAmount += amount; }
      if (r.status === 'APPROVED') { acc.approvedCount += 1; acc.approvedAmount += amount; }
      if (r.status === 'REJECTED') { acc.rejectedCount += 1; }
      return acc;
    },
    { pendingCount: 0, pendingAmount: 0, approvedCount: 0, approvedAmount: 0, rejectedCount: 0 },
  );
  return { requests, summary };
}

const REQUEST_STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];

export async function listAllRequests(query = {}) {
  const status = REQUEST_STATUSES.includes(query.status) ? query.status : null;
  return prisma.investmentRequest.findMany({
    where: status ? { status } : {},
    include: { ...requestInclude, user: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
}

/**
 * Admin decision on a simulated investment request.
 * Units are calculated on the server from the latest NAV at approval time.
 * Balance and holdings are never taken from the client.
 */
export async function decideRequest(admin, id, { status, reviewNote }) {
  return prisma.$transaction(async (tx) => {
    const request = await tx.investmentRequest.findUnique({ where: { id }, include: requestInclude });
    if (!request) throw ApiError.notFound('Investment request not found.');
    if (request.status !== 'PENDING') throw ApiError.conflict('This request has already been processed.');

    if (status === 'REJECTED') {
      const updated = await tx.investmentRequest.update({
        where: { id },
        data: { status: 'REJECTED', reviewNote: reviewNote ?? 'Rejected by administrator', reviewedById: admin.id, reviewedAt: new Date() },
        include: requestInclude,
      });
      await tx.notification.create({
        data: {
          userId: request.userId,
          title: 'Investment request rejected',
          body: `Your simulated request for ${request.fund.name} was rejected. ${reviewNote || ''}`.trim(),
          link: '/portfolio/requests',
        },
      });
      return updated;
    }

    const navMap = await latestNavMap([request.fundId]);
    const nav = navMap.get(request.fundId);
    if (!nav) {
      throw ApiError.conflict('This fund has no NAV data. Add a NAV entry before approving requests.');
    }
    const amount = num(request.amount) || 0;
    const units = amount / nav.nav;

    const updated = await tx.investmentRequest.update({
      where: { id },
      data: {
        status: 'APPROVED',
        units: new Prisma.Decimal(units.toFixed(4)),
        navAtRequest: new Prisma.Decimal(nav.nav),
        reviewNote: reviewNote ?? null,
        reviewedById: admin.id,
        reviewedAt: new Date(),
      },
      include: requestInclude,
    });
    await tx.transactionEvent.create({
      data: {
        userId: request.userId,
        type: 'INVESTMENT_SETTLED',
        referenceType: 'InvestmentRequest',
        referenceId: request.id,
        amount: new Prisma.Decimal(amount.toFixed(2)),
        description: `Simulated units allocated in ${request.fund.name} at NAV ${nav.nav}`,
      },
    });
    await tx.notification.create({
      data: {
        userId: request.userId,
        title: 'Investment request approved',
        body: `Your simulated request for ${request.fund.name} was approved at NAV ${nav.nav}.`,
        link: '/portfolio',
      },
    });
    return updated;
  });
}

export async function cancelRequest(user, id) {
  const request = await prisma.investmentRequest.findUnique({ where: { id } });
  if (!request) throw ApiError.notFound('Investment request not found.');
  if (request.userId !== user.id) throw ApiError.forbidden('You can only cancel your own requests.');
  if (request.status !== 'PENDING') throw ApiError.conflict('Only pending requests can be cancelled.');
  return prisma.investmentRequest.update({ where: { id }, data: { status: 'CANCELLED' }, include: requestInclude });
}
