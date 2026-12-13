import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canTransition,
  nextStatusForSubmit,
  isContributable,
  REVIEW_ACTIONS,
} from '../src/modules/campaigns/campaign.lifecycle.js';

test('draft can be submitted but not approved directly', () => {
  assert.equal(canTransition('DRAFT', 'SUBMITTED'), true);
  assert.equal(canTransition('DRAFT', 'APPROVED'), false);
});

test('admin review path follows the defined lifecycle', () => {
  assert.equal(nextStatusForSubmit('DRAFT'), 'SUBMITTED');
  assert.equal(canTransition('SUBMITTED', 'UNDER_REVIEW'), true);
  assert.equal(canTransition('UNDER_REVIEW', 'APPROVED'), true);
  assert.equal(canTransition('UNDER_REVIEW', 'REJECTED'), true);
  assert.equal(canTransition('APPROVED', 'OPEN'), true);
  assert.equal(canTransition('OPEN', 'FUNDED'), true);
  assert.equal(canTransition('OPEN', 'COMPLETED'), true);
  assert.equal(canTransition('COMPLETED', 'OPEN'), false);
});

test('changes requested returns the campaign to the organizer', () => {
  assert.equal(REVIEW_ACTIONS.REQUEST_CHANGES, 'CHANGES_REQUESTED');
  assert.equal(canTransition('UNDER_REVIEW', 'CHANGES_REQUESTED'), true);
  assert.equal(canTransition('CHANGES_REQUESTED', 'SUBMITTED'), true);
  assert.equal(nextStatusForSubmit('CHANGES_REQUESTED'), 'SUBMITTED');
});

test('a live or rejected campaign cannot be submitted again', () => {
  assert.throws(() => nextStatusForSubmit('OPEN'));
  assert.throws(() => nextStatusForSubmit('REJECTED'));
});

test('contributions are accepted only for open, unexpired campaigns', () => {
  const now = new Date('2026-01-01T00:00:00Z');
  assert.equal(isContributable('OPEN', '2026-01-10T00:00:00Z', now), true);
  assert.equal(isContributable('OPEN', '2025-12-31T00:00:00Z', now), false);
  assert.equal(isContributable('APPROVED', '2026-01-10T00:00:00Z', now), false);
  assert.equal(isContributable('SUSPENDED', '2026-01-10T00:00:00Z', now), false);
  assert.equal(isContributable('FUNDED', '2026-01-10T00:00:00Z', now), false);
});
