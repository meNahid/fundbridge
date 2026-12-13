/**
 * Campaign lifecycle rules. The backend is the only place that decides
 * which status change is allowed; clients submit an action, never a status.
 */
const TRANSITIONS = {
  DRAFT: ['SUBMITTED'],
  SUBMITTED: ['UNDER_REVIEW'],
  UNDER_REVIEW: ['APPROVED', 'REJECTED', 'CHANGES_REQUESTED'],
  CHANGES_REQUESTED: ['SUBMITTED'],
  APPROVED: ['OPEN'],
  OPEN: ['FUNDED', 'UNSUCCESSFUL', 'SUSPENDED', 'COMPLETED'],
  FUNDED: ['COMPLETED'],
  UNSUCCESSFUL: [],
  REJECTED: [],
  SUSPENDED: ['OPEN', 'COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
};

export function canTransition(from, to) {
  return (TRANSITIONS[from] || []).includes(to);
}

export function assertTransition(from, to) {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid campaign status transition: ${from} -> ${to}`);
  }
}

/** The submit action is available to the campaign owner. */
export function nextStatusForSubmit(current) {
  if (!['DRAFT', 'CHANGES_REQUESTED'].includes(current)) {
    throw new Error('Only a draft or a campaign with requested changes can be submitted.');
  }
  return 'SUBMITTED';
}

/** Admin review actions map to target statuses. */
export const REVIEW_ACTIONS = {
  START_REVIEW: 'UNDER_REVIEW',
  APPROVE: 'APPROVED',
  REJECT: 'REJECTED',
  REQUEST_CHANGES: 'CHANGES_REQUESTED',
  OPEN: 'OPEN',
  SUSPEND: 'SUSPENDED',
  MARK_UNSUCCESSFUL: 'UNSUCCESSFUL',
  MARK_COMPLETED: 'COMPLETED',
};

/** Campaigns the public may see without authentication. */
export const PUBLIC_STATUSES = ['APPROVED', 'OPEN', 'FUNDED', 'UNSUCCESSFUL', 'COMPLETED'];

/** Contributions are accepted only in these states, before the deadline. */
export function isContributable(status, deadline, now = new Date()) {
  if (status !== 'OPEN') return false;
  return new Date(deadline).getTime() >= now.getTime();
}
