import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export function SkyBandHeader({
  breadcrumbs,
  badge,
  leadingVisual,
  title,
  description,
  badges,
  actions,
  children,
  className = '',
}) {
  return (
    <section className={`relative overflow-hidden border-b border-light-200/80 ${className}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/hero-sky.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(220, 243, 250, 0.45) 0%, rgba(245, 251, 253, 0.80) 62%, #fbfbfb 100%)',
        }}
      />

      <div className="fb-container relative z-10 pb-8 pt-28 sm:pb-10 sm:pt-32 lg:pt-36">
        {breadcrumbs?.length ? (
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-light-900">
            {breadcrumbs.map((item, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
                  {idx > 0 && <ChevronRight className="size-3.5 text-light-700" />}
                  {item.to && !isLast ? (
                    <Link to={item.to} className="transition hover:text-dark-900">
                      {item.label}
                    </Link>
                  ) : (
                    <span className={isLast ? 'text-dark-900 font-semibold' : ''}>{item.label}</span>
                  )}
                </span>
              );
            })}
          </nav>
        ) : null}

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            {badge && (
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/80 px-3 py-1 text-xs font-semibold text-brand-900 shadow-xs backdrop-blur-sm">
                {badge}
              </span>
            )}

            <div className="flex items-start gap-4">
              {leadingVisual && <div className="shrink-0 pt-1">{leadingVisual}</div>}
              <div>
                <h1 className="type-page text-dark-900">{title}</h1>
                {badges && <div className="mt-2.5 flex flex-wrap items-center gap-2">{badges}</div>}
                {description && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-light-900 sm:text-base">{description}</p>}
              </div>
            </div>
          </div>

          {actions && <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">{actions}</div>}
        </div>

        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}

export default SkyBandHeader;
