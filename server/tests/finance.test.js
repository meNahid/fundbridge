import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normaliseSeries,
  periodReturn,
  annualisedVolatility,
  maxDrawdown,
  latestNav,
  valueHoldings,
} from '../src/utils/finance.js';

const DAY = 24 * 60 * 60 * 1000;
function series(values, startDaysAgo = values.length - 1) {
  return values.map((nav, i) => ({ navDate: new Date(Date.now() - (startDaysAgo - i) * DAY), nav }));
}

test('periodReturn calculates a simple percentage change', () => {
  const s = normaliseSeries(series([10, 11, 12]));
  assert.equal(periodReturn(s, 2), 20);
});

test('periodReturn is null when history is too short', () => {
  const s = normaliseSeries(series([10]));
  assert.equal(periodReturn(s, 365), null);
  assert.equal(periodReturn(normaliseSeries([]), 30), null);
});

test('latestNav returns the last point after sorting', () => {
  const s = normaliseSeries([
    { navDate: new Date('2025-01-02'), nav: 12 },
    { navDate: new Date('2025-01-01'), nav: 10 },
  ]);
  assert.deepEqual(latestNav(s).nav, 12);
});

test('volatility and drawdown abstain when there is not enough data', () => {
  const s = normaliseSeries(series([10, 10.1, 10.2]));
  assert.equal(annualisedVolatility(s), null);
  assert.equal(maxDrawdown(s), null);
});

test('maxDrawdown finds the worst peak-to-trough fall', () => {
  const s = normaliseSeries(series([100, 120, 90, 95, 130]));
  assert.equal(maxDrawdown(s), -25);
});

test('portfolio values only approved requests with NAV data', () => {
  const requests = [
    { fundId: 1, fund: { name: 'Fund A', code: 'A', category: 'Equity' }, status: 'APPROVED', amount: 1000, units: 100 },
    { fundId: 1, fund: { name: 'Fund A', code: 'A', category: 'Equity' }, status: 'APPROVED', amount: 500, units: 50 },
    { fundId: 1, fund: { name: 'Fund A', code: 'A', category: 'Equity' }, status: 'PENDING', amount: 999, units: null },
  ];
  const holdings = valueHoldings(requests);
  assert.equal(holdings.length, 1);
  assert.equal(holdings[0].invested, 1500);
  assert.equal(holdings[0].units, 150);
  assert.equal(holdings[0].requests, 2);
  assert.equal(holdings[0].currentValue, null);
  assert.ok(holdings[0].valuationNote);
});
