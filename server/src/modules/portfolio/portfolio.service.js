import prisma from '../../config/prisma.js';
import { num, valueHoldings } from '../../utils/finance.js';
import { latestNavMap } from '../../utils/nav.js';

const MONTHS_BACK = 6;

function monthKey(date) {
  return new Date(date).toISOString().slice(0, 7);
}

function lastMonths(count) {
  const out = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    out.push(d.toISOString().slice(0, 7));
  }
  return out;
}

/**
 * Investor portfolio.
 * Mutual fund holdings (approved simulated requests) and crowdfunding
 * participation are kept separate. Crowdfunding is never shown as a
 * liquid, market-valued asset.
 */
export async function getPortfolio(user) {
  if (user.role !== 'INVESTOR') {
    return {
      fundHoldings: [],
      crowdfunding: { contributions: [], totalContributed: 0, count: 0 },
      totals: { invested: 0, currentValue: 0, gain: null, totalContributed: 0 },
      charts: { activity: [], categoryExposure: [], allocation: [] },
      notes: ['The portfolio view is available for investor accounts.'],
    };
  }

  const [requests, contributions, transactions] = await Promise.all([
    prisma.investmentRequest.findMany({
      where: { userId: user.id },
      include: { fund: { select: { id: true, name: true, code: true, category: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.contribution.findMany({
      where: { investorId: user.id },
      include: {
        campaign: { select: { id: true, title: true, status: true, category: true, deadline: true, raisedAmount: true, targetAmount: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.transactionEvent.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 200 }),
  ]);

  const approved = requests.filter((r) => r.status === 'APPROVED');
  const navMap = await latestNavMap(approved.map((r) => r.fundId));

  const holdings = valueHoldings(approved).map((holding) => {
    const nav = navMap.get(holding.fundId);
    const latest = nav ? { nav: nav.nav, navDate: nav.navDate } : null;
    const currentValue = latest ? Number((holding.units * latest.nav).toFixed(2)) : null;
    return {
      ...holding,
      latestNav: latest,
      currentValue,
      gain: currentValue === null ? null : Number((currentValue - holding.invested).toFixed(2)),
      gainPercent: currentValue === null || holding.invested === 0
        ? null
        : Number((((currentValue - holding.invested) / holding.invested) * 100).toFixed(2)),
      valuationNote: latest ? null : 'No NAV data is available, so no market value is shown for this holding.',
    };
  });

  const confirmed = contributions.filter((c) => c.status === 'CONFIRMED');
  const totalContributed = Number(confirmed.reduce((sum, c) => sum + (num(c.amount) || 0), 0).toFixed(2));
  const invested = Number(holdings.reduce((sum, h) => sum + h.invested, 0).toFixed(2));
  const valuedHoldings = holdings.filter((h) => h.currentValue !== null);
  const currentValue = valuedHoldings.length
    ? Number(valuedHoldings.reduce((sum, h) => sum + h.currentValue, 0).toFixed(2))
    : null;
  const totalUnits = Number(holdings.reduce((sum, h) => sum + h.units, 0).toFixed(4));
  const gain = currentValue === null || valuedHoldings.length === 0 ? null : Number((currentValue - holdings.reduce((s, h) => s + (h.currentValue === null ? 0 : h.invested), 0)).toFixed(2));

  const months = lastMonths(MONTHS_BACK);
  const activity = months.map((month) => {
    const monthTx = transactions.filter((t) => monthKey(t.createdAt) === month);
    return {
      month,
      invested: Number(
        monthTx
          .filter((t) => ['INVESTMENT_SETTLED', 'INVESTMENT_REQUEST'].includes(t.type))
          .reduce((s, t) => s + (num(t.amount) || 0), 0)
          .toFixed(2),
      ),
      contributed: Number(
        monthTx.filter((t) => t.type === 'CONTRIBUTION').reduce((s, t) => s + (num(t.amount) || 0), 0).toFixed(2),
      ),
    };
  });

  const exposureMap = new Map();
  for (const holding of holdings) {
    const key = holding.category || 'Unclassified';
    exposureMap.set(key, Number(((exposureMap.get(key) || 0) + holding.invested).toFixed(2)));
  }
  const categoryExposure = [...exposureMap.entries()].map(([category, value]) => ({ category, value }));

  const allocation = [
    { name: 'Mutual fund holdings', value: invested },
    { name: 'Crowdfunding (simulated)', value: totalContributed },
  ].filter((row) => row.value > 0);

  return {
    fundHoldings: holdings,
    crowdfunding: {
      contributions: confirmed.map((c) => ({
        id: c.id,
        amount: num(c.amount),
        status: c.status,
        createdAt: c.createdAt,
        campaign: {
          id: c.campaign.id,
          title: c.campaign.title,
          status: c.campaign.status,
          category: c.campaign.category,
          deadline: c.campaign.deadline,
        },
      })),
      totalContributed,
      count: confirmed.length,
    },
    totals: {
      invested,
      currentValue,
      units: totalUnits,
      gain,
      totalContributed,
    },
    charts: { activity, categoryExposure, allocation },
    notes: [
      'All amounts are simulated. FundBridge does not hold or move real money.',
      'Mutual fund holdings are valued only when NAV data exists for the valuation date.',
      'Crowdfunding participation is shown at contribution amount only. It is not a liquid market-valued asset.',
    ],
  };
}

export async function listTransactions(user) {
  return prisma.transactionEvent.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 200 });
}

/** Small CSV report built on the server from authoritative stored values. */
export async function portfolioReport(user) {
  const portfolio = await getPortfolio(user);
  const lines = [
    'FundBridge simulated portfolio report',
    `Investor,${user.name}`,
    `Generated at,${new Date().toISOString()}`,
    'All values are simulated. Not financial advice.',
    '',
    'Holding type,Name,Invested (BDT),Units,Current value (BDT),Note',
  ];
  for (const h of portfolio.fundHoldings) {
    lines.push(`Mutual fund,"${h.fundName.replaceAll('"', "'")}",${h.invested},${h.units},${h.currentValue ?? ''},"${h.valuationNote ?? ''}"`);
  }
  for (const c of portfolio.crowdfunding.contributions) {
    lines.push(`Crowdfunding,"${c.campaign.title.replaceAll('"', "'")}",${c.amount},,,"Project status: ${c.campaign.status}"`);
  }
  lines.push('', `Total invested,${portfolio.totals.invested}`);
  lines.push(`Total crowdfunding,${portfolio.totals.totalContributed}`);
  lines.push(`Current fund value,${portfolio.totals.currentValue ?? 'Not valued'}`);
  return lines.join('\n');
}
