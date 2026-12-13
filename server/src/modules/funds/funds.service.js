import prisma from '../../config/prisma.js';
import ApiError from '../../utils/ApiError.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';
import { latestNavMap } from '../../utils/nav.js';
import {
  normaliseSeries,
  periodReturn,
  annualisedVolatility,
  maxDrawdown,
  latestNav,
  num,
} from '../../utils/finance.js';

const fundInclude = {
  amc: { select: { id: true, name: true, shortCode: true, accentColor: true, custodian: true, website: true, description: true, establishedYear: true } },
  manager: { select: { id: true, designation: true, user: { select: { name: true } } } },
};

export async function listFunds(query) {
  const { page, limit, skip, take } = getPagination(query);
  const where = {};
  if (query.search) {
    where.OR = [
      { name: { contains: query.search } },
      { code: { contains: query.search } },
      { category: { contains: query.search } },
      { amc: { name: { contains: query.search } } },
    ];
  }
  if (query.category) where.category = query.category;
  if (query.fundType) where.fundType = query.fundType;
  if (query.riskLevel) where.riskLevel = query.riskLevel;
  if (query.amcId) where.amcId = query.amcId;
  where.status = query.includeInactive ? undefined : 'ACTIVE';
  if (where.status === undefined) delete where.status;

  const sortMap = {
    name: { name: 'asc' },
    newest: { inceptionDate: 'desc' },
    aum: { aum: 'desc' },
  };
  const orderBy = sortMap[query.sort] || { name: 'asc' };

  const [total, funds] = await Promise.all([
    prisma.fund.count({ where }),
    prisma.fund.findMany({ where, include: fundInclude, orderBy, skip, take }),
  ]);

  // Latest NAV per fund in one query.
  const navByFund = await latestNavMap(funds.map((f) => f.id));

  const items = funds.map((fund) => {
    const nav = navByFund.get(fund.id);
    return {
      ...fund,
      latestNav: nav ? { nav: num(nav.nav), navDate: nav.navDate } : null,
    };
  });

  return { items, meta: paginationMeta(total, page, limit) };
}

export async function getFilterOptions() {
  const [categories, fundTypes, riskLevels, amcs] = await Promise.all([
    prisma.fund.findMany({ distinct: ['category'], select: { category: true }, where: { status: 'ACTIVE' } }),
    prisma.fund.findMany({ distinct: ['fundType'], select: { fundType: true }, where: { status: 'ACTIVE' } }),
    prisma.fund.findMany({ distinct: ['riskLevel'], select: { riskLevel: true }, where: { status: 'ACTIVE' } }),
    prisma.assetManagementCompany.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
  ]);
  return {
    categories: categories.map((c) => c.category).sort(),
    fundTypes: fundTypes.map((c) => c.fundType).sort(),
    riskLevels: riskLevels.map((c) => c.riskLevel).sort(),
    amcs,
  };
}

export async function getFundById(id) {
  const fund = await prisma.fund.findUnique({
    where: { id },
    include: {
      ...fundInclude,
      documents: {
        select: { id: true, title: true, type: true, fileName: true, sourceDate: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  });
  if (!fund) throw ApiError.notFound('Fund not found.');
  const navRows = await prisma.fundNavHistory.findMany({
    where: { fundId: id },
    orderBy: { navDate: 'desc' },
    take: 30,
  });
  const series = normaliseSeries(navRows);
  return { ...fund, latestNav: latestNav(series), recentNav: series.slice(-30) };
}

const RANGES = { '1M': 31, '3M': 92, '6M': 183, '1Y': 365, ALL: null };

export async function getNavHistory(id, range = '1Y') {
  const fund = await prisma.fund.findUnique({ where: { id }, select: { id: true, name: true } });
  if (!fund) throw ApiError.notFound('Fund not found.');
  const days = RANGES[range] ?? 365;
  const since = days ? new Date(Date.now() - days * 24 * 60 * 60 * 1000) : null;
  const rows = await prisma.fundNavHistory.findMany({
    where: { fundId: id, ...(since ? { navDate: { gte: since } } : {}) },
    orderBy: { navDate: 'asc' },
  });
  const series = normaliseSeries(rows);
  return {
    fund,
    range,
    points: series.map((p) => ({ date: p.date, nav: p.nav })),
    summary: {
      latest: latestNav(series),
      returnPercent: days ? periodReturn(series, days) : null,
    },
    note: 'NAV history is sample data for this academic prototype unless a source is shown.',
  };
}

export async function compareFunds(ids) {
  if (!Array.isArray(ids) || ids.length < 2 || ids.length > 4) {
    throw ApiError.badRequest('Select 2 to 4 funds to compare.');
  }
  const unique = [...new Set(ids.map(Number))];
  if (unique.length < 2) throw ApiError.badRequest('Select at least 2 different funds.');

  const funds = await prisma.fund.findMany({ where: { id: { in: unique } }, include: fundInclude });
  if (funds.length !== unique.length) throw ApiError.notFound('One or more selected funds were not found.');

  const navRows = await prisma.fundNavHistory.findMany({
    where: { fundId: { in: unique } },
    orderBy: { navDate: 'asc' },
  });

  const ordered = unique.map((id) => funds.find((f) => f.id === id));
  const metrics = ordered.map((fund) => {
    const series = normaliseSeries(navRows.filter((r) => r.fundId === fund.id));
    return {
      id: fund.id,
      name: fund.name,
      code: fund.code,
      category: fund.category,
      fundType: fund.fundType,
      riskLevel: fund.riskLevel,
      amc: fund.amc?.name ?? null,
      amcId: fund.amc?.id ?? null,
      amcShortCode: fund.amc?.shortCode ?? null,
      amcAccentColor: fund.amc?.accentColor ?? null,
      latestNav: latestNav(series),
      minInvestment: num(fund.minInvestment),
      expenseRatio: num(fund.expenseRatio),
      exitLoad: fund.exitLoad !== null ? num(fund.exitLoad) : null,
      equityPct: fund.equityPct,
      bondsPct: fund.bondsPct,
      cashPct: fund.cashPct,
      aum: num(fund.aum),
      returns: {
        '1M': periodReturn(series, 31),
        '6M': periodReturn(series, 183),
        '1Y': periodReturn(series, 365),
      },
      volatility1Y: annualisedVolatility(series.slice(-366), 20),
      maxDrawdown1Y: maxDrawdown(series.slice(-366), 5),
      navPointCount: series.length,
    };
  });

  // Data-completeness notes so users are never misled by missing values.
  const notes = [];
  const categories = new Set(metrics.map((m) => m.category));
  if (categories.size > 1) notes.push('Selected funds belong to different categories; compare returns with caution.');
  for (const metric of metrics) {
    if (metric.navPointCount < 2) notes.push(`${metric.name} has no NAV history, so returns are not shown.`);
    else if (metric.returns['1Y'] === null) notes.push(`${metric.name} has less than one year of NAV history; the 1Y return is unavailable.`);
    if (metric.expenseRatio === null) notes.push(`${metric.name} has no expense ratio on record.`);
  }
  return {
    funds: metrics,
    notes,
    metricsDefinition: {
      returns: 'Simple percentage change in NAV over the stated period.',
      volatility: 'Annualised standard deviation of daily returns (252 trading days). Needs at least 20 daily points.',
      maxDrawdown: 'Largest peak-to-trough NAV fall in the last year.',
    },
    disclaimer: 'Past or simulated performance does not indicate future results. All values are for education only.',
  };
}

/** Resolve the AMC a fund manager may manage, or null for admins. */
async function managerAmcId(user) {
  if (user.role !== 'FUND_MANAGER') return null;
  const profile = await prisma.fundManagerProfile.findUnique({ where: { userId: user.id } });
  if (!profile) throw ApiError.forbidden('No fund manager profile is linked to this account.');
  return profile.amcId;
}

export async function createFund(user, payload) {
  const amcId = user.role === 'ADMIN' ? payload.amcId : await managerAmcId(user);
  if (!amcId) throw ApiError.badRequest('An asset management company is required.');
  const amc = await prisma.assetManagementCompany.findUnique({ where: { id: amcId } });
  if (!amc) throw ApiError.badRequest('Asset management company not found.');

  const duplicate = await prisma.fund.findUnique({ where: { code: payload.code } });
  if (duplicate) throw ApiError.conflict('A fund with this code already exists.');

  return prisma.fund.create({
    data: {
      ...payload,
      amcId,
      managerId: user.role === 'FUND_MANAGER' ? (await prisma.fundManagerProfile.findUnique({ where: { userId: user.id } }))?.id : payload.managerId ?? null,
      disclosureDate: payload.disclosureDate ?? new Date(),
    },
    include: fundInclude,
  });
}

export async function updateFund(user, id, payload) {
  const fund = await prisma.fund.findUnique({ where: { id } });
  if (!fund) throw ApiError.notFound('Fund not found.');
  if (user.role === 'FUND_MANAGER') {
    const amcId = await managerAmcId(user);
    if (fund.amcId !== amcId) throw ApiError.forbidden('You can only edit funds of your own asset management company.');
  }
  if (payload.code && payload.code !== fund.code) {
    const dup = await prisma.fund.findUnique({ where: { code: payload.code } });
    if (dup) throw ApiError.conflict('A fund with this code already exists.');
  }
  return prisma.fund.update({
    where: { id },
    data: { ...payload, disclosureDate: new Date() },
    include: fundInclude,
  });
}

export async function addNavPoint(user, fundId, { navDate, nav }) {
  const fund = await prisma.fund.findUnique({ where: { id: fundId } });
  if (!fund) throw ApiError.notFound('Fund not found.');
  if (user.role === 'FUND_MANAGER') {
    const amcId = await managerAmcId(user);
    if (fund.amcId !== amcId) throw ApiError.forbidden('You can only update funds of your own asset management company.');
  }
  const date = new Date(navDate);
  if (date.getTime() > Date.now()) throw ApiError.badRequest('NAV date cannot be in the future.');
  const point = await prisma.fundNavHistory.upsert({
    where: { fundId_navDate: { fundId, navDate: date } },
    create: { fundId, navDate: date, nav },
    update: { nav },
  });
  await prisma.fund.update({ where: { id: fundId }, data: { disclosureDate: new Date() } });
  return point;
}

// ---------------------------------------------------------------- watchlist

export async function getWatchlist(userId) {
  const rows = await prisma.fundWatchlist.findMany({
    where: { userId },
    include: { fund: { include: fundInclude } },
    orderBy: { createdAt: 'desc' },
  });
  const navByFund = await latestNavMap(rows.map((r) => r.fundId));
  return rows.map((row) => {
    const nav = navByFund.get(row.fundId);
    return {
      id: row.id,
      createdAt: row.createdAt,
      fund: { ...row.fund, latestNav: nav ? { nav: num(nav.nav), navDate: nav.navDate } : null },
    };
  });
}

export async function addToWatchlist(userId, fundId) {
  const fund = await prisma.fund.findUnique({ where: { id: fundId }, select: { id: true } });
  if (!fund) throw ApiError.notFound('Fund not found.');
  return prisma.fundWatchlist.upsert({
    where: { userId_fundId: { userId, fundId } },
    create: { userId, fundId },
    update: {},
  });
}

export async function removeFromWatchlist(userId, fundId) {
  const existing = await prisma.fundWatchlist.findUnique({ where: { userId_fundId: { userId, fundId } } });
  if (!existing) throw ApiError.notFound('This fund is not in your watchlist.');
  await prisma.fundWatchlist.delete({ where: { userId_fundId: { userId, fundId } } });
}
