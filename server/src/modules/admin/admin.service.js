import prisma from '../../config/prisma.js';
import ApiError from '../../utils/ApiError.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';

export async function listUsers(query) {
  const { page, limit, skip, take } = getPagination(query, { defaultLimit: 15 });
  const where = {};
  const ROLES = ['INVESTOR', 'ORGANIZER', 'FUND_MANAGER', 'ADMIN'];
  const STATUSES = ['ACTIVE', 'SUSPENDED'];
  if (ROLES.includes(query.role)) where.role = query.role;
  if (STATUSES.includes(query.status)) where.status = query.status;
  if (query.search) {
    where.OR = [{ name: { contains: query.search } }, { email: { contains: query.search } }];
  }
  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        organizerProfile: { select: { organizationName: true, verificationStatus: true } },
        fundManagerProfile: { select: { amcId: true, designation: true, amc: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
  ]);
  return { items: users, meta: paginationMeta(total, page, limit) };
}

const ASSIGNABLE_ROLES = ['INVESTOR', 'ORGANIZER', 'FUND_MANAGER', 'ADMIN'];

export async function changeRole(admin, userId, role) {
  if (!ASSIGNABLE_ROLES.includes(role)) throw ApiError.badRequest('Unknown role.');
  if (userId === admin.id) throw ApiError.badRequest('You cannot change your own role.');
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw ApiError.notFound('User not found.');

  return prisma.$transaction(async (tx) => {
    const updated = await tx.user.update({ where: { id: userId }, data: { role } });
    // Keep role-specific profiles consistent.
    if (role === 'INVESTOR') {
      await tx.investorProfile.upsert({ where: { userId }, create: { userId }, update: {} });
    }
    if (role === 'ORGANIZER') {
      await tx.organizerProfile.upsert({
        where: { userId },
        create: { userId, organizationName: user.name, contactEmail: user.email },
        update: {},
      });
    }
    await tx.notification.create({
      data: { userId, title: 'Your role changed', body: `An administrator changed your account role to ${role}.` },
    });
    return updated;
  });
}

export async function changeStatus(admin, userId, status) {
  if (userId === admin.id) throw ApiError.badRequest('You cannot change your own account status.');
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw ApiError.notFound('User not found.');
  if (user.role === 'ADMIN') throw ApiError.forbidden('Administrator accounts cannot be suspended from this screen.');
  return prisma.user.update({ where: { id: userId }, data: { status } });
}

export async function verifyOrganizer(admin, organizerId, { verificationStatus, note }) {
  const profile = await prisma.organizerProfile.findUnique({ where: { id: organizerId } });
  if (!profile) throw ApiError.notFound('Organizer profile not found.');
  const updated = await prisma.organizerProfile.update({
    where: { id: organizerId },
    data: { verificationStatus },
  });
  await prisma.notification.create({
    data: {
      userId: profile.userId,
      title: `Organizer verification ${verificationStatus.toLowerCase()}`,
      body: note || `Your organizer profile is now ${verificationStatus}.`,
      link: '/organizer/profile',
    },
  });
  return updated;
}

/**
 * Assign a fund manager account to an asset management company.
 * A fund manager can only maintain funds of the assigned AMC.
 */
export async function assignFundManager(admin, userId, { amcId, designation }) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, role: true, name: true } });
  if (!user) throw ApiError.notFound('User not found.');
  if (user.role !== 'FUND_MANAGER') throw ApiError.badRequest('Change the user role to FUND_MANAGER first.');
  const amc = await prisma.assetManagementCompany.findUnique({ where: { id: amcId } });
  if (!amc) throw ApiError.badRequest('Asset management company not found.');

  const profile = await prisma.fundManagerProfile.upsert({
    where: { userId },
    create: { userId, amcId, designation: designation ?? null },
    update: { amcId, designation: designation ?? null },
    include: { amc: { select: { id: true, name: true } }, user: { select: { id: true, name: true } } },
  });
  await prisma.notification.create({
    data: {
      userId,
      title: 'Fund manager assignment updated',
      body: `You now manage funds for ${amc.name}.`,
      link: '/manage/funds',
    },
  });
  return profile;
}

export async function listOrganizers() {
  return prisma.organizerProfile.findMany({
    include: {
      user: { select: { id: true, name: true, email: true, status: true, createdAt: true } },
      _count: { select: { campaigns: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function listAuditLogs(query) {
  const { page, limit, skip, take } = getPagination(query, { defaultLimit: 25 });
  const where = {};
  if (query.action) where.action = { contains: query.action };
  if (query.actorId) where.actorId = Number(query.actorId);
  const [total, logs] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
      include: { actor: { select: { id: true, name: true, role: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
  ]);
  return { items: logs, meta: paginationMeta(total, page, limit) };
}

export async function getStats() {
  const [users, funds, campaigns, contributions, requests, complaints] = await Promise.all([
    prisma.user.count(),
    prisma.fund.count({ where: { status: 'ACTIVE' } }),
    prisma.campaign.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.contribution.aggregate({ where: { status: 'CONFIRMED' }, _sum: { amount: true }, _count: { _all: true } }),
    prisma.investmentRequest.groupBy({ by: ['status'], _count: { _all: true }, _sum: { amount: true } }),
    prisma.complaint.groupBy({ by: ['status'], _count: { _all: true } }),
  ]);
  return {
    users,
    activeFunds: funds,
    campaignsByStatus: campaigns.map((c) => ({ status: c.status, count: c._count._all })),
    contributions: {
      count: contributions._count._all,
      totalSimulated: contributions._sum.amount ? Number(contributions._sum.amount) : 0,
    },
    investmentRequests: requests.map((r) => ({
      status: r.status,
      count: r._count._all,
      total: r._sum.amount ? Number(r._sum.amount) : 0,
    })),
    complaintsByStatus: complaints.map((c) => ({ status: c.status, count: c._count._all })),
    isSimulated: true,
  };
}
