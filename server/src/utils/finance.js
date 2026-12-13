/**
 * Pure financial helpers. All metrics are calculated on the server from
 * stored NAV/contribution data; nothing here trusts client input.
 * Missing history yields null, never an invented value.
 */

export const num = (value) => {
  if (value === null || value === undefined) return null;
  const n = typeof value === 'number' ? value : Number(value.toString());
  return Number.isFinite(n) ? n : null;
};

const round = (value, digits = 2) => (value === null ? null : Number(value.toFixed(digits)));

/** Sort ascending by date and keep { date: Date, nav: number } points. */
export function normaliseSeries(rows = []) {
  return rows
    .map((r) => ({ date: new Date(r.navDate ?? r.date), nav: num(r.nav) }))
    .filter((p) => p.nav !== null && p.nav > 0 && !Number.isNaN(p.date.getTime()))
    .sort((a, b) => a.date - b.date);
}

function valueOnOrBefore(series, targetDate) {
  let picked = null;
  for (const point of series) {
    if (point.date <= targetDate) picked = point;
    else break;
  }
  return picked;
}

/**
 * Percentage return over a lookback period.
 * Returns null when there is no NAV point at or before the start date.
 */
export function periodReturn(series, days) {
  if (!Array.isArray(series) || series.length < 2) return null;
  const last = series[series.length - 1];
  const target = new Date(last.date.getTime() - days * 24 * 60 * 60 * 1000);
  const start = valueOnOrBefore(series, target);
  if (!start || start.date > last.date) return null;
  return round(((last.nav - start.nav) / start.nav) * 100);
}

/** Daily simple returns from a NAV series. */
export function dailyReturns(series) {
  const out = [];
  for (let i = 1; i < series.length; i += 1) {
    const prev = series[i - 1].nav;
    if (prev > 0) out.push((series[i].nav - prev) / prev);
  }
  return out;
}

/** Annualised volatility (%) from daily returns. Null when insufficient data. */
export function annualisedVolatility(series, minPoints = 20) {
  const returns = dailyReturns(series);
  if (returns.length < minPoints) return null;
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((a, b) => a + (b - mean) ** 2, 0) / (returns.length - 1);
  return round(Math.sqrt(variance) * Math.sqrt(252) * 100);
}

/** Maximum drawdown (%) from peak to trough. Null when insufficient data. */
export function maxDrawdown(series, minPoints = 5) {
  if (!Array.isArray(series) || series.length < minPoints) return null;
  let peak = series[0].nav;
  let worst = 0;
  for (const point of series) {
    if (point.nav > peak) peak = point.nav;
    const drawdown = ((point.nav - peak) / peak) * 100;
    if (drawdown < worst) worst = drawdown;
  }
  return round(worst);
}

/** Latest NAV point. */
export function latestNav(series) {
  if (!series.length) return null;
  const last = series[series.length - 1];
  return { nav: last.nav, navDate: last.date };
}

/**
 * Portfolio valuation for approved mutual fund requests.
 * A holding is valued only when NAV data exists for the fund.
 */
export function valueHoldings(requests) {
  const byFund = new Map();
  for (const request of requests) {
    const fundId = request.fundId;
    const entry = byFund.get(fundId) || {
      fundId,
      fundName: request.fund?.name || `Fund ${fundId}`,
      fundCode: request.fund?.code || '',
      category: request.fund?.category || null,
      invested: 0,
      units: 0,
      requests: 0,
      latestNav: null,
      navDate: null,
    };
    // Only settled (APPROVED) requests count toward holdings.
    if (request.status === 'APPROVED') {
      entry.invested += num(request.amount) || 0;
      entry.units += num(request.units) || 0;
      entry.requests += 1;
    }
    byFund.set(fundId, entry);
  }
  return [...byFund.values()].map((entry) => {
    const currentValue = entry.latestNav === null ? null : round(entry.units * entry.latestNav);
    return {
      ...entry,
      invested: round(entry.invested),
      units: round(entry.units, 4),
      currentValue,
      gain: currentValue === null ? null : round(currentValue - entry.invested),
      gainPercent:
        currentValue === null || entry.invested === 0 ? null : round(((currentValue - entry.invested) / entry.invested) * 100),
      valuationNote:
        currentValue === null
          ? 'No NAV data is available for this fund, so no market value is shown.'
          : null,
    };
  });
}
