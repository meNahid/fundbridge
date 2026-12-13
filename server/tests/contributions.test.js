import test from 'node:test';
import assert from 'node:assert/strict';
import { validateContributionAmount } from '../src/modules/contributions/contributions.service.js';

const now = new Date('2026-06-01T00:00:00Z');
const base = {
  status: 'OPEN',
  deadline: '2026-06-30T00:00:00Z',
  minContribution: 500,
  maxContribution: 50000,
  targetAmount: 100000,
  raisedAmount: 20000,
};

test('valid contribution passes', () => {
  assert.equal(validateContributionAmount(5000, base, now), null);
});

test('zero, negative and over-precision amounts are rejected', () => {
  assert.match(validateContributionAmount(0, base, now), /greater than zero/);
  assert.match(validateContributionAmount(-10, base, now), /greater than zero/);
  assert.match(validateContributionAmount(10.555, base, now), /two decimal/);
});

test('minimum and maximum bounds are enforced', () => {
  assert.match(validateContributionAmount(100, base, now), /Minimum contribution/);
  assert.match(validateContributionAmount(60000, base, now), /Maximum contribution/);
});

test('campaigns that are not open reject contributions', () => {
  for (const status of ['DRAFT', 'SUBMITTED', 'REJECTED', 'SUSPENDED', 'FUNDED', 'COMPLETED', 'CANCELLED']) {
    assert.match(validateContributionAmount(5000, { ...base, status }, now), /not open/);
  }
});

test('expired campaigns reject contributions', () => {
  assert.match(
    validateContributionAmount(5000, { ...base, deadline: '2026-05-01T00:00:00Z' }, now),
    /not open/,
  );
});

test('a contribution may not exceed the remaining target', () => {
  const wide = { ...base, maxContribution: 100000 };
  assert.match(validateContributionAmount(85000, wide, now), /remaining amount is 80000/i);
  assert.equal(validateContributionAmount(80000, wide, now), null);
});

test('fully funded campaigns reject new contributions', () => {
  assert.match(validateContributionAmount(5000, { ...base, raisedAmount: 100000 }, now), /reached its target/);
});
