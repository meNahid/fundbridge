import { Button } from './Button.jsx';

export function Loader({ label = 'Loading…', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 py-10 text-sm text-muted ${className}`} role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand/20 border-t-brand" aria-hidden="true" />
      {label}
    </div>
  );
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-xl bg-line/70 ${className}`} aria-hidden="true" />;
}

export function EmptyState({ title = 'Nothing here yet', description, action, icon }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-12 text-center">
      {icon && <div className="mb-3 text-brand">{icon}</div>}
      <h3 className="text-base font-semibold text-navy">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry, title = 'We could not load this content' }) {
  const message = typeof error === 'string' ? error : error?.message;
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50/70 p-6" role="alert">
      <h3 className="text-base font-semibold text-danger">{title}</h3>
      <p className="mt-1 text-sm text-danger/90">{message || 'An unexpected error occurred.'}</p>
      {Array.isArray(error?.errors) && error.errors.length > 0 && (
        <ul className="mt-2 list-inside list-disc text-sm text-danger/90">
          {error.errors.map((item) => (
            <li key={`${item.field}-${item.message}`}>
              {item.field ? `${item.field}: ` : ''}
              {item.message}
            </li>
          ))}
        </ul>
      )}
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function Alert({ tone = 'brand', title, children, className = '' }) {
  const styles = {
    brand: 'border-brand/30 bg-brand-light text-brand-dark',
    teal: 'border-teal/30 bg-teal-light text-teal-dark',
    warn: 'border-amber-200 bg-amber-50 text-warn',
    danger: 'border-red-200 bg-red-50 text-danger',
  };
  return (
    <div className={`rounded-xl border px-4 py-3 text-sm ${styles[tone] || styles.brand} ${className}`} role="status">
      {title && <p className="font-semibold">{title}</p>}
      <div className={title ? 'mt-1' : ''}>{children}</div>
    </div>
  );
}

export function SimulatedNote({ children = 'All investments, contributions and balances on FundBridge are simulated. This is an academic prototype, not a financial service.' }) {
  return (
    <p className="text-xs text-muted">
      <span className="mr-1 inline-flex items-center rounded bg-brand-light px-1.5 py-0.5 font-semibold text-brand">SIMULATED</span>
      {children}
    </p>
  );
}
