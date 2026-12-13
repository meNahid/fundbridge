import prisma from '../../config/prisma.js';
import ApiError from '../../utils/ApiError.js';
import { normaliseSeries, periodReturn, latestNav, num } from '../../utils/finance.js';
import { latestNavMap } from '../../utils/nav.js';
import { PUBLIC_STATUSES } from '../campaigns/campaign.lifecycle.js';

export async function getOverview() {
  const [
    totalUsers,
    totalFunds,
    totalOpenCampaigns,
    totalAmcs,
    approvedInvestmentsAgg,
    confirmedContributionsAgg,
    amcsRaw,
    fundsRaw,
    campaignsRaw,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.fund.count({ where: { status: 'ACTIVE' } }),
    prisma.campaign.count({ where: { status: { in: PUBLIC_STATUSES } } }),
    prisma.assetManagementCompany.count(),
    prisma.investmentRequest.aggregate({
      where: { status: 'APPROVED' },
      _sum: { amount: true },
    }),
    prisma.contribution.aggregate({
      where: { status: 'CONFIRMED' },
      _sum: { amount: true },
    }),
    prisma.assetManagementCompany.findMany({
      include: {
        funds: {
          where: { status: 'ACTIVE' },
          select: { id: true, aum: true },
        },
      },
      orderBy: { id: 'asc' },
    }),
    prisma.fund.findMany({
      where: { status: 'ACTIVE' },
      include: {
        amc: { select: { id: true, name: true, shortCode: true, accentColor: true } },
      },
      orderBy: [{ isFeatured: 'desc' }, { aum: 'desc' }],
      take: 6,
    }),
    prisma.campaign.findMany({
      where: { status: 'OPEN' },
      include: {
        organizer: { select: { organizationName: true, verificationStatus: true } },
        _count: { select: { contributions: true } },
      },
      orderBy: { deadline: 'asc' },
      take: 4,
    }),
  ]);

  const fundIds = fundsRaw.map((f) => f.id);
  const navRows = await prisma.fundNavHistory.findMany({
    where: { fundId: { in: fundIds } },
    orderBy: { navDate: 'asc' },
  });

  const featuredFunds = fundsRaw.map((fund) => {
    const series = normaliseSeries(navRows.filter((r) => r.fundId === fund.id));
    const latest = latestNav(series);
    const return1Y = periodReturn(series, 365);
    const return6M = periodReturn(series, 183);
    const returnSinceInception =
      series.length >= 2 && series[0].nav > 0
        ? Number((((series[series.length - 1].nav - series[0].nav) / series[0].nav) * 100).toFixed(2))
        : null;

    return {
      id: fund.id,
      code: fund.code,
      name: fund.name,
      category: fund.category,
      fundType: fund.fundType,
      riskLevel: fund.riskLevel,
      minInvestment: num(fund.minInvestment),
      expenseRatio: fund.expenseRatio !== null ? num(fund.expenseRatio) : null,
      exitLoad: fund.exitLoad !== null ? num(fund.exitLoad) : null,
      equityPct: fund.equityPct,
      bondsPct: fund.bondsPct,
      cashPct: fund.cashPct,
      aum: fund.aum !== null ? num(fund.aum) : null,
      isFeatured: fund.isFeatured,
      amc: fund.amc,
      latestNav: latest,
      return1Y,
      return6M,
      returnTotal: returnSinceInception,
    };
  });

  const amcs = amcsRaw.map((amc) => ({
    id: amc.id,
    name: amc.name,
    shortCode: amc.shortCode,
    description: amc.description,
    website: amc.website,
    custodian: amc.custodian,
    accentColor: amc.accentColor,
    establishedYear: amc.establishedYear,
    fundCount: amc.funds.length,
    totalAum: amc.funds.reduce((sum, f) => sum + (f.aum ? num(f.aum) : 0), 0),
  }));

  const now = Date.now();
  const openCampaigns = campaignsRaw.map((c) => {
    const target = num(c.targetAmount) || 0;
    const raised = num(c.raisedAmount) || 0;
    const progressPercent = target > 0 ? Math.min(100, Math.round((raised / target) * 100)) : 0;
    const daysLeft = Math.max(0, Math.ceil((new Date(c.deadline).getTime() - now) / (1000 * 60 * 60 * 24)));
    return {
      id: c.id,
      title: c.title,
      summary: c.summary,
      category: c.category,
      status: c.status,
      targetAmount: target,
      raisedAmount: raised,
      progressPercent,
      daysLeft,
      deadline: c.deadline,
      organizer: c.organizer,
      contributorsCount: c._count?.contributions ?? 0,
    };
  });

  const investmentTotal = num(approvedInvestmentsAgg._sum.amount) || 0;
  const contributionTotal = num(confirmedContributionsAgg._sum.amount) || 0;

  return {
    stats: {
      totalUsers,
      totalFunds,
      totalOpenCampaigns,
      totalAmcs,
      totalInvestmentProcessedBdt: investmentTotal + contributionTotal,
    },
    featuredFunds,
    amcs,
    openCampaigns,
  };
}

export async function listAmcs() {
  const amcs = await prisma.assetManagementCompany.findMany({
    include: {
      funds: {
        where: { status: 'ACTIVE' },
        orderBy: { aum: 'desc' },
      },
    },
    orderBy: { name: 'asc' },
  });

  const allFundIds = amcs.flatMap((a) => a.funds.map((f) => f.id));
  const navMap = await latestNavMap(allFundIds);

  return amcs.map((amc) => ({
    id: amc.id,
    name: amc.name,
    shortCode: amc.shortCode,
    description: amc.description,
    website: amc.website,
    custodian: amc.custodian,
    accentColor: amc.accentColor,
    establishedYear: amc.establishedYear,
    fundCount: amc.funds.length,
    totalAum: amc.funds.reduce((sum, f) => sum + (f.aum ? num(f.aum) : 0), 0),
    funds: amc.funds.map((fund) => {
      const nav = navMap.get(fund.id);
      return {
        id: fund.id,
        code: fund.code,
        name: fund.name,
        category: fund.category,
        fundType: fund.fundType,
        riskLevel: fund.riskLevel,
        minInvestment: num(fund.minInvestment),
        expenseRatio: fund.expenseRatio !== null ? num(fund.expenseRatio) : null,
        aum: fund.aum !== null ? num(fund.aum) : null,
        latestNav: nav ? { nav: num(nav.nav), navDate: nav.navDate } : null,
      };
    }),
  }));
}

export async function getAmcById(idOrSlug) {
  const numericId = Number(idOrSlug);
  const amc = Number.isInteger(numericId) && numericId > 0
    ? await prisma.assetManagementCompany.findUnique({
        where: { id: numericId },
        include: {
          funds: {
            where: { status: 'ACTIVE' },
            orderBy: { aum: 'desc' },
          },
        },
      })
    : await prisma.assetManagementCompany.findFirst({
        where: {
          OR: [
            { shortCode: { equals: String(idOrSlug) } },
            { name: { contains: String(idOrSlug).replaceAll('-', ' ') } },
          ],
        },
        include: {
          funds: {
            where: { status: 'ACTIVE' },
            orderBy: { aum: 'desc' },
          },
        },
      });

  if (!amc) {
    throw ApiError.notFound('Asset management company not found.');
  }

  const fundIds = amc.funds.map((f) => f.id);
  const navRows = fundIds.length
    ? await prisma.fundNavHistory.findMany({
        where: { fundId: { in: fundIds } },
        orderBy: { navDate: 'asc' },
      })
    : [];

  return {
    id: amc.id,
    name: amc.name,
    shortCode: amc.shortCode,
    description: amc.description,
    website: amc.website,
    custodian: amc.custodian,
    accentColor: amc.accentColor,
    establishedYear: amc.establishedYear,
    fundCount: amc.funds.length,
    totalAum: amc.funds.reduce((sum, f) => sum + (f.aum ? num(f.aum) : 0), 0),
    funds: amc.funds.map((fund) => {
      const series = normaliseSeries(navRows.filter((r) => r.fundId === fund.id));
      const latest = latestNav(series);
      const return1Y = periodReturn(series, 365);
      const return6M = periodReturn(series, 183);
      const returnTotal =
        series.length >= 2 && series[0].nav > 0
          ? Number((((series[series.length - 1].nav - series[0].nav) / series[0].nav) * 100).toFixed(2))
          : null;

      return {
        id: fund.id,
        code: fund.code,
        name: fund.name,
        category: fund.category,
        fundType: fund.fundType,
        riskLevel: fund.riskLevel,
        minInvestment: num(fund.minInvestment),
        expenseRatio: fund.expenseRatio !== null ? num(fund.expenseRatio) : null,
        exitLoad: fund.exitLoad !== null ? num(fund.exitLoad) : null,
        equityPct: fund.equityPct,
        bondsPct: fund.bondsPct,
        cashPct: fund.cashPct,
        aum: fund.aum !== null ? num(fund.aum) : null,
        inceptionDate: fund.inceptionDate,
        latestNav: latest,
        return1Y,
        return6M,
        returnTotal,
      };
    }),
  };
}

export async function subscribeNewsletter({ email, source = 'footer' }) {
  const subscriber = await prisma.newsletterSubscriber.upsert({
    where: { email },
    create: { email, source },
    update: { source },
  });
  return { id: subscriber.id, email: subscriber.email, subscribedAt: subscriber.createdAt };
}
