import { Link } from 'react-router-dom';
import { StatusBadge } from '../common/index.js';
import { formatDate, formatMoney } from '../../utils/format.js';

export function FundCard({ fund, selectable = false, selected = false, onSelect }) {
  const short = (fund.amc?.shortCode || fund.code?.split('-')[0] || 'FB').slice(0, 4);
  return (
    <div
      className={`group flex h-full flex-col justify-between rounded-3xl border bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-300 ${
        selected ? 'border-brand-500 ring-2 ring-brand-500/40' : 'border-light-200'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="grid size-10 shrink-0 place-items-center rounded-xl text-[11px] font-bold text-white shadow-sm"
              style={{ backgroundColor: fund.amc?.accentColor || '#248da2' }}
            >
              {short}
            </span>
            <div className="min-w-0">
              <Link
                to={`/funds/${fund.id}`}
                className="block truncate text-base font-semibold text-dark-900 transition-colors group-hover:text-brand-800"
              >
                {fund.name}
              </Link>
              <p className="mt-0.5 truncate text-xs text-light-900">
                {fund.code} · {fund.amc?.name}
              </p>
            </div>
          </div>
          {selectable ? (
            <input
              type="checkbox"
              className="mt-1 size-4 cursor-pointer accent-brand-500"
              checked={selected}
              onChange={() => onSelect?.(fund.id)}
              aria-label={`Select ${fund.name} for comparison`}
            />
          ) : (
            <StatusBadge status={fund.riskLevel} />
          )}
        </div>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-light-100 px-2.5 py-0.5 text-[11px] font-medium text-dark-700">{fund.category}</span>
          <span className="rounded-full bg-light-100 px-2.5 py-0.5 text-[11px] font-medium text-dark-700">
            {fund.fundType === 'OPEN_END' ? 'Open end' : 'Closed end'}
          </span>
          <span className="rounded-full border border-brand-500 px-2.5 py-0.5 text-[11px] font-medium text-dark-900">
            Invest via FundBridge
          </span>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-end justify-between gap-2 border-t border-light-200 pt-3.5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-light-900">Latest NAV</p>
            <p className="tabular text-xl font-semibold text-dark-900">
              {fund.latestNav ? `৳ ${Number(fund.latestNav.nav).toFixed(4)}` : '—'}
            </p>
            <p className="text-[11px] text-light-900">{fund.latestNav ? formatDate(fund.latestNav.navDate) : 'No NAV data'}</p>
          </div>
          <div className="text-right text-xs text-light-900">
            <p className="tabular font-medium text-dark-700">Min. {formatMoney(fund.minInvestment, { compact: true })}</p>
            <p className="mt-0.5 tabular">Expense {fund.expenseRatio === null ? '—' : `${Number(fund.expenseRatio).toFixed(2)}%`}</p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <Link to={`/funds/${fund.id}`} className="text-sm font-semibold text-brand-800 hover:underline">
            View fund details →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default FundCard;
