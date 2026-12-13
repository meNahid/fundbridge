import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Calculator, GraduationCap, Home, Landmark, Scale } from 'lucide-react';
import { formatMoney } from '../../utils/format.js';

export const CALC_ROUTES = [
  { key: 'mutual-fund-calculator', to: '/calculators/mutual-fund-calculator', label: 'Mutual Fund & SIP', icon: Calculator },
  { key: 'tax', to: '/calculators/tax', label: 'Income Tax', icon: Landmark },
  { key: 'investment', to: '/calculators/investment', label: 'Investment Comparison', icon: Scale },
  { key: 'study-abroad-cost', to: '/calculators/study-abroad-cost', label: 'Study Abroad Cost', icon: GraduationCap },
  { key: 'home-affordability', to: '/calculators/home-affordability', label: 'Home Affordability', icon: Home },
];

export function calcSipFv(monthly, annualPct, years) {
  const r = annualPct / 100 / 12;
  const n = Math.max(1, Math.round(years * 12));
  if (r === 0) return monthly * n;
  return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
}

export function calcLumpsumFv(principal, annualPct, years) {
  return principal * Math.pow(1 + annualPct / 100, years);
}

export function calcMonthlyRequiredForGoal(goalAmount, annualPct, years) {
  if (goalAmount <= 0) return 0;
  const r = annualPct / 100 / 12;
  const n = Math.max(1, Math.round(years * 12));
  if (r === 0) return Math.round(goalAmount / n);
  const factor = ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
  return Math.round(goalAmount / factor);
}

export function calcEmi(principal, annualRatePct, years) {
  if (principal <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  const n = Math.max(1, Math.round(years * 12));
  if (r === 0) return principal / n;
  const factor = Math.pow(1 + r, n);
  return (principal * r * factor) / (factor - 1);
}

export function CalculatorSwitcher({ activeKey }) {
  return (
    <nav aria-label="Calculators navigation" className="flex flex-wrap gap-2">
      {CALC_ROUTES.map((item) => {
        const Icon = item.icon;
        const active = activeKey === item.key;
        return (
          <Link
            key={item.key}
            to={item.to}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              active
                ? 'bg-dark-900 text-white shadow-xs'
                : 'border border-white/80 bg-white/85 text-dark-700 hover:bg-white hover:text-dark-900'
            }`}
          >
            <Icon className={`size-4 ${active ? 'text-brand-400' : 'text-brand-700'}`} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function SectionCard({ number, title, subtitle, children, className = '' }) {
  return (
    <div className={`rounded-3xl border border-light-300 bg-white p-5 shadow-card sm:p-6 ${className}`}>
      {(number || title) && (
        <div className="mb-5 border-b border-light-200 pb-4">
          <div className="flex items-center gap-2.5">
            {number && (
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-900">
                {number}
              </span>
            )}
            <h2 className="text-base font-bold text-dark-900 sm:text-lg">{title}</h2>
          </div>
          {subtitle && <p className="mt-1 text-xs text-light-900 sm:text-sm">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
}

export function MoneyField({ label, hint, value, onChange, prefix = '৳', suffix, min = 0, step = 1000 }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-dark-900 sm:text-sm">{label}</label>
        {hint && <span className="text-[11px] text-light-900">{hint}</span>}
      </div>
      <div className="flex items-center rounded-xl border border-light-400 bg-light-75/70 px-3.5 py-2.5 transition focus-within:border-brand-700 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-300/35">
        {prefix && <span className="mr-2 text-sm font-semibold text-light-900">{prefix}</span>}
        <input
          type="number"
          min={min}
          step={step}
          value={value}
          onChange={(e) => onChange(Math.max(min, Number(e.target.value) || 0))}
          className="tabular min-w-0 flex-1 bg-transparent text-sm font-semibold text-dark-900 outline-none"
        />
        {suffix && <span className="ml-2 text-xs font-medium text-light-900">{suffix}</span>}
      </div>
    </div>
  );
}

export function RangeRow({ label, value, displayValue, min, max, step = 1, onChange, minLabel, maxLabel }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-dark-900 sm:text-sm">{label}</span>
        <span className="tabular rounded-full bg-brand-100 px-3 py-0.5 text-xs font-bold text-brand-900">
          {displayValue ?? value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-light-200 accent-brand-700"
      />
      {(minLabel || maxLabel) && (
        <div className="mt-1 flex justify-between text-[11px] text-light-900">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      )}
    </div>
  );
}

export function SaveViaFundCard({ targetGap, years = 5, funds = [], title = 'Save for it with FundBridge' }) {
  const [selectedFundId, setSelectedFundId] = useState('');

  const topFunds = useMemo(() => funds.filter((f) => f.status !== 'CLOSED').slice(0, 6), [funds]);
  const chosen = useMemo(() => {
    if (!topFunds.length) return null;
    return topFunds.find((f) => String(f.id) === String(selectedFundId)) || topFunds[0];
  }, [topFunds, selectedFundId]);

  const assumedPct = chosen?.return1Y && chosen.return1Y > 5 ? Number(chosen.return1Y) : 13.5;
  const requiredSip = calcMonthlyRequiredForGoal(Math.max(0, targetGap), assumedPct, Math.max(1, years));

  return (
    <div className="rounded-3xl border border-brand-200 bg-gradient-to-br from-brand-50 via-white to-light-50 p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex rounded-full bg-brand-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-900">
            Live DB Mutual Fund Planner
          </span>
          <h3 className="mt-2 text-lg font-bold text-dark-900">{title}</h3>
          <p className="mt-1 text-xs text-light-900 sm:text-sm">
            See how much you need to invest monthly into a real FundBridge mutual fund to close your shortfall in {years} year
            {years === 1 ? '' : 's'}.
          </p>
        </div>
      </div>

      {topFunds.length > 0 && (
        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-semibold text-dark-900">Select mutual fund</label>
          <select
            value={chosen?.id || ''}
            onChange={(e) => setSelectedFundId(e.target.value)}
            className="w-full rounded-xl border border-light-300 bg-white px-3.5 py-2.5 text-sm font-medium text-dark-900 focus:border-brand-700 focus:outline-none"
          >
            {topFunds.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({f.category} · {f.return1Y ? `${f.return1Y}% 1Y` : 'Est. 13.5%'})
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-light-200 bg-white px-4 py-3.5">
        <div>
          <p className="text-xs text-light-900">Estimated Monthly SIP Needed</p>
          <p className="tabular mt-0.5 text-2xl font-bold text-brand-900">
            {targetGap <= 0 ? '৳ 0 (Already covered)' : formatMoney(requiredSip)}
            {targetGap > 0 && <span className="text-xs font-normal text-light-900"> /month</span>}
          </p>
        </div>
        {chosen && (
          <Link
            to={`/funds/${chosen.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-800"
          >
            View {chosen.code}
            <ArrowUpRight className="size-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
