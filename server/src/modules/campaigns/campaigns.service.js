import prisma from '../../config/prisma.js';
import ApiError from '../../utils/ApiError.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';
import { num } from '../../utils/finance.js';
import { canTransition, nextStatusForSubmit, REVIEW_ACTIONS, PUBLIC_STATUSES } from './campaign.lifecycle.js';

const campaignInclude = {
  organizer: {
    select: {
      id: true,
      organizationName: true,
      verificationStatus: true,
      userId: true,
      user: { select: { id: true, name: true } },
    },
  },
  _count: { select: { contributions: true, updates: true, documents: true } },
};

export function toCampaignDto(campaign) {
  const target = num(campaign.targetAmount) || 0;
  const raised = num(campaign.raisedAmount) || 0;
  const now = Date.now();
  return {
    ...campaign,
    targetAmount: target,
    raisedAmount: raised,
    minContribution: num(campaign.minContribution),
    maxContribution: num(campaign.maxContribution),
    progressPercent: target > 0 ? Number(Math.min(100, (raised / target) * 100).toFixed(1)) : 0,
    remainingAmount: Math.max(0, Number((target - raised).toFixed(2))),
    daysLeft: Math.max(0, Math.ceil((new Date(campaign.deadline).getTime() - now) / (24 * 60 * 60 * 1000))),
    isExpired: new Date(campaign.deadline).getTime() < now,
    isSimulated: true,
  };
}

async function organizerFromUser(user, tx = prisma) {
  const profile = await tx.organizerProfile.findUnique({ where: { userId: user.id } });
  if (!profile) throw ApiError.forbidden('Complete your organizer profile before managing campaigns.');
  return profile;
}

export async function listCampaigns(query, user) {
  const { page, limit, skip, take } = getPagination(query, { defaultLimit: 9 });
  const where = {};

  // Non-admins only ever see publicly visible campaigns on the public list.
  if (user?.role === 'ADMIN' && query.status === 'ALL') {
    // admin sees everything
  } else {
    where.status = query.status && query.status !== 'ALL' && PUBLIC_STATUSES.includes(query.status) ? query.status : { in: PUBLIC_STATUSES };
  }
  if (query.category) where.category = query.category;
  if (query.search) {
    where.OR = [{ title: { contains: query.search } }, { summary: { contains: query.search } }, { category: { contains: query.search } }];
  }

  const orderBy = query.sort === 'endingSoon' ? { deadline: 'asc' } : query.sort === 'newest' ? { createdAt: 'desc' } : { createdAt: 'desc' };

  const [total, campaigns] = await Promise.all([
    prisma.campaign.count({ where }),
    prisma.campaign.findMany({ where, include: campaignInclude, orderBy, skip, take }),
  ]);
  return { items: campaigns.map(toCampaignDto), meta: paginationMeta(total, page, limit) };
}

export async function getCampaignCategories() {
  const rows = await prisma.campaign.findMany({
    distinct: ['category'],
    select: { category: true },
    where: { status: { in: PUBLIC_STATUSES } },
  });
  return rows.map((r) => r.category).sort();
}

export async function getCampaign(user, id) {
  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: {
      ...campaignInclude,
      documents: {
        select: { id: true, title: true, type: true, fileName: true, sourceDate: true, createdAt: true, uploadedBy: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      },
      updates: { include: { author: { select: { name: true, role: true } } }, orderBy: { createdAt: 'desc' } },
      contributions: {
        select: {
          id: true,
          amount: true,
          status: true,
          message: true,
          createdAt: true,
          isSimulated: true,
          investor: { select: { name: true } },
        },
        where: { status: 'CONFIRMED' },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
      reviewer: { select: { name: true } },
    },
  });
  if (!campaign) throw ApiError.notFound('Campaign not found.');

  const ownerUserId = campaign.organizer?.userId;
  const isOwner = user && ownerUserId === user.id;
  const isAdmin = user?.role === 'ADMIN';
  if (!PUBLIC_STATUSES.includes(campaign.status) && !isOwner && !isAdmin) {
    throw ApiError.notFound('Campaign not found.');
  }

  const dto = toCampaignDto(campaign);
  // Contributions are private between investor and organizer/admin.
  const contributions = isOwner || isAdmin
    ? campaign.contributions
    : campaign.contributions.map((c) => ({ ...c, investor: { name: 'Investor' } }));
  return { ...dto, contributions, canContribute: campaign.status === 'OPEN' && !dto.isExpired, isOwner, isAdmin };
}

export async function createCampaign(user, payload) {
  const organizer = await organizerFromUser(user);
  const deadline = new Date(payload.deadline);
  if (deadline.getTime() <= Date.now()) throw ApiError.badRequest('Deadline must be in the future.');
  if (Number(payload.minContribution) > Number(payload.targetAmount)) {
    throw ApiError.badRequest('Minimum contribution cannot be larger than the target amount.');
  }

  const campaign = await prisma.campaign.create({
    data: {
      organizerId: organizer.id,
      title: payload.title,
      summary: payload.summary,
      description: payload.description,
      category: payload.category,
      targetAmount: payload.targetAmount,
      minContribution: payload.minContribution,
      maxContribution: payload.maxContribution ?? null,
      deadline,
      useOfFunds: payload.useOfFunds,
      milestones: payload.milestones ?? null,
      riskDisclosure: payload.riskDisclosure,
      status: 'DRAFT',
    },
    include: campaignInclude,
  });
  return toCampaignDto(campaign);
}

export async function updateCampaign(user, id, payload) {
  const campaign = await prisma.campaign.findUnique({ where: { id }, include: { organizer: true } });
  if (!campaign) throw ApiError.notFound('Campaign not found.');
  if (campaign.organizer.userId !== user.id && user.role !== 'ADMIN') {
    throw ApiError.forbidden('You can only edit your own campaigns.');
  }
  if (!['DRAFT', 'CHANGES_REQUESTED', 'SUBMITTED'].includes(campaign.status) && user.role !== 'ADMIN') {
    throw ApiError.conflict('This campaign can no longer be edited while it is under review or live.');
  }
  if (payload.deadline && new Date(payload.deadline).getTime() <= Date.now()) {
    throw ApiError.badRequest('Deadline must be in the future.');
  }
  const updated = await prisma.campaign.update({
    where: { id },
    data: { ...payload, ...(payload.deadline ? { deadline: new Date(payload.deadline) } : {}) },
    include: campaignInclude,
  });
  return toCampaignDto(updated);
}

export async function submitCampaign(user, id) {
  const campaign = await prisma.campaign.findUnique({ where: { id }, include: { organizer: true, _count: { select: { documents: true } } } });
  if (!campaign) throw ApiError.notFound('Campaign not found.');
  if (campaign.organizer.userId !== user.id && user.role !== 'ADMIN') {
    throw ApiError.forbidden('You can only submit your own campaigns.');
  }
  let nextStatus;
  try {
    nextStatus = nextStatusForSubmit(campaign.status);
  } catch (error) {
    throw ApiError.conflict(error.message);
  }
  if (campaign._count.documents === 0) {
    throw ApiError.badRequest('Attach at least one supporting document before submitting for review.');
  }
  const updated = await prisma.campaign.update({
    where: { id },
    data: { status: nextStatus, submittedAt: new Date(), reviewNote: null },
    include: campaignInclude,
  });
  return toCampaignDto(updated);
}

export async function reviewCampaign(admin, id, { action, note }) {
  const targetStatus = REVIEW_ACTIONS[action];
  if (!targetStatus) throw ApiError.badRequest('Unknown review action.');

  const campaign = await prisma.campaign.findUnique({ where: { id }, include: { organizer: true } });
  if (!campaign) throw ApiError.notFound('Campaign not found.');
  if (!canTransition(campaign.status, targetStatus)) {
    throw ApiError.conflict(`A campaign in ${campaign.status} cannot move to ${targetStatus}.`);
  }
  if (['REJECT', 'REQUEST_CHANGES', 'SUSPEND'].includes(action) && !note) {
    throw ApiError.badRequest('Provide a note that explains the decision.');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const saved = await tx.campaign.update({
      where: { id },
      data: {
        status: targetStatus,
        reviewNote: note ?? null,
        reviewedAt: new Date(),
        reviewedById: admin.id,
      },
      include: campaignInclude,
    });
    await tx.notification.create({
      data: {
        userId: campaign.organizer.userId,
        title: `Campaign ${targetStatus.replaceAll('_', ' ').toLowerCase()}`,
        body: note || `Your campaign "${campaign.title}" moved to ${targetStatus}.`,
        link: `/organizer/campaigns/${campaign.id}`,
      },
    });
    return saved;
  });
  return toCampaignDto(updated);
}

export async function addCampaignUpdate(user, id, { title, body }) {
  const campaign = await prisma.campaign.findUnique({ where: { id }, include: { organizer: true } });
  if (!campaign) throw ApiError.notFound('Campaign not found.');
  const isOwner = campaign.organizer.userId === user.id;
  if (!isOwner && user.role !== 'ADMIN') throw ApiError.forbidden('You can only post updates for your own campaigns.');
  if (isOwner && !PUBLIC_STATUSES.includes(campaign.status)) {
    throw ApiError.conflict('Updates can be posted only after the campaign is approved.');
  }
  return prisma.campaignUpdate.create({
    data: { campaignId: id, authorId: user.id, title, body },
    include: { author: { select: { name: true, role: true } } },
  });
}

export async function getMyCampaigns(user) {
  const organizer = await prisma.organizerProfile.findUnique({ where: { userId: user.id } });
  if (!organizer) return [];
  const campaigns = await prisma.campaign.findMany({
    where: { organizerId: organizer.id },
    include: campaignInclude,
    orderBy: { createdAt: 'desc' },
  });
  return campaigns.map(toCampaignDto);
}

const ALL_STATUSES = [
  'DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'REJECTED',
  'OPEN', 'FUNDED', 'UNSUCCESSFUL', 'COMPLETED', 'SUSPENDED', 'CANCELLED',
];

export async function listForReview(query) {
  const { page, limit, skip, take } = getPagination(query, { defaultLimit: 20 });
  const where = {};
  if (query.status && query.status !== 'ALL' && ALL_STATUSES.includes(query.status)) where.status = query.status;
  const [total, campaigns] = await Promise.all([
    prisma.campaign.count({ where }),
    prisma.campaign.findMany({ where, include: campaignInclude, orderBy: { submittedAt: 'desc' }, skip, take }),
  ]);
  return { items: campaigns.map(toCampaignDto), meta: paginationMeta(total, page, limit) };
}
