import { Link } from 'react-router-dom';
import { formatNumber } from '../../utils/format.js';

export function StatCard({ label, value, hint, tone = 'brand', icon }) {
  const tones = {
    brand: 'bg-brand-light text-brand',
    teal: 'bg-teal-light text-teal-dark',
    neutral: 'bg-canvas text-muted',
    warn: 'bg-amber-50 text-warn',
  };
  return (
    <div className="fb-card flex items-start gap-4 p-5">
      {icon && <div className={`rounded-xl p-2.5 ${tones[tone] || tones.brand}`}>{icon}</div>}
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
        <p className="mt-1 truncate text-xl font-semibold text-navy">{value}</p>
        {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      </div>
    </div>
  );
}

export function ProgressBar({ value = 0, label, className = '', showLabel = true }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className={className}>
      {showLabel && (
        <div className="mb-1 flex justify-between text-xs text-muted">
          <span>{label || 'Progress'}</span>
          <span className="font-semibold text-ink">{pct.toFixed(1)}%</span>
        </div>
      )}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Progress'}
      >
        <div className="h-full rounded-full bg-gradient-to-r from-brand to-teal transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Pagination({ meta, onPage }) {
  if (!meta || meta.totalPages <= 1) return null;
  return (
    <nav className="mt-6 flex flex-wrap items-center justify-between gap-3" aria-label="Pagination">
      <p className="text-sm text-muted">
        Page {meta.page} of {meta.totalPages} · {formatNumber(meta.total, 0)} results
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className="rounded-lg border border-line px-3 py-1.5 text-sm text-ink disabled:opacity-40"
          disabled={!meta.hasPrev}
          onClick={() => onPage(meta.page - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className="rounded-lg border border-line px-3 py-1.5 text-sm text-ink disabled:opacity-40"
          disabled={!meta.hasNext}
          onClick={() => onPage(meta.page + 1)}
        >
          Next
        </button>
      </div>
    </nav>
  );
}

export function InfoRow({ label, value, children }) {
  return (
    <div className="flex flex-wrap justify-between gap-2 border-b border-line py-2.5 last:border-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm font-medium text-ink">{children ?? value}</dd>
    </div>
  );
}

export function Breadcrumb({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3 text-xs text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
            {item.to ? (
              <Link to={item.to} className="hover:text-brand">
                {item.label}
              </Link>
            ) : (
              <span className="text-ink">{item.label}</span>
            )}
            {index < items.length - 1 && <span aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Glossary({ term, definition }) {
  return (
    <span className="group relative inline-flex items-center">
      <span className="cursor-help border-b border-dotted border-muted/70">{term}</span>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-64 -translate-x-1/2 rounded-lg bg-navy px-3 py-2 text-xs font-normal leading-relaxed text-white shadow-lg group-hover:block group-focus-within:block"
      >
        {definition}
      </span>
    </span>
  );
}
