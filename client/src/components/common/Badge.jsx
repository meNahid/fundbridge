const tones = {
  neutral: 'bg-canvas text-muted border-line',
  brand: 'bg-brand-light text-brand border-brand/20',
  teal: 'bg-teal-light text-teal-dark border-teal/20',
  ok: 'bg-green-50 text-ok border-green-200',
  warn: 'bg-amber-50 text-warn border-amber-200',
  danger: 'bg-red-50 text-danger border-red-200',
};

export const STATUS_TONES = {
  ACTIVE: 'ok',
  VERIFIED: 'ok',
  OPEN: 'teal',
  APPROVED: 'ok',
  FUNDED: 'ok',
  COMPLETED: 'brand',
  CONFIRMED: 'ok',
  PENDING: 'warn',
  SUBMITTED: 'brand',
  UNDER_REVIEW: 'brand',
  DRAFT: 'neutral',
  CHANGES_REQUESTED: 'warn',
  SUSPENDED: 'danger',
  REJECTED: 'danger',
  UNSUCCESSFUL: 'danger',
  CANCELLED: 'neutral',
  IN_REVIEW: 'brand',
  RESOLVED: 'ok',
  REVERSED: 'danger',
  LOW: 'ok',
  MODERATE: 'warn',
  HIGH: 'warn',
  VERY_HIGH: 'danger',
};

export function Badge({ tone = 'neutral', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone] || tones.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status, className = '' }) {
  const label = String(status || '')
    .toLowerCase()
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return (
    <Badge tone={STATUS_TONES[status] || 'neutral'} className={className}>
      {label || '—'}
    </Badge>
  );
}

export default Badge;
