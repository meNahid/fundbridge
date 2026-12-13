import prisma from '../config/prisma.js';
import { num } from './finance.js';

/**
 * Latest NAV for many funds using the ORM only (no raw SQL).
 * Returns Map<fundId, { nav: number, navDate: Date }>.
 */
export async function latestNavMap(fundIds = []) {
  const ids = [...new Set(fundIds.map(Number).filter(Number.isInteger))];
  if (ids.length === 0) return new Map();
  const grouped = await prisma.fundNavHistory.groupBy({
    by: ['fundId'],
    where: { fundId: { in: ids } },
    _max: { navDate: true },
  });
  const where = grouped
    .filter((g) => g._max.navDate)
    .map((g) => ({ fundId: g.fundId, navDate: g._max.navDate }));
  if (where.length === 0) return new Map();
  const points = await prisma.fundNavHistory.findMany({ where: { OR: where } });
  return new Map(points.map((p) => [p.fundId, { nav: num(p.nav), navDate: p.navDate }]));
}
