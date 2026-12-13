import test from 'node:test';
import assert from 'node:assert/strict';
import { validateInvestment } from '../src/modules/portfolio/investments.service.js';

test('investment below the minimum is rejected', () => {
  assert.match(validateInvestment(1000, { status: 'ACTIVE', minInvestment: 5000 }), /Minimum investment/);
});

test('investment in an inactive fund is rejected', () => {
  assert.match(validateInvestment(10000, { status: 'SUSPENDED', minInvestment: 5000 }), /not open/);
});

test('valid investment passes', () => {
  assert.equal(validateInvestment(5000, { status: 'ACTIVE', minInvestment: 5000 }), null);
});

test('zero amount is rejected', () => {
  assert.match(validateInvestment(0, { status: 'ACTIVE', minInvestment: 0 }), /greater than zero/);
});
