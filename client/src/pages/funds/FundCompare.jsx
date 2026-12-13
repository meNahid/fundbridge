import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Plus, Search, Sparkles, X, AlertCircle } from 'lucide-react';
import { fundService } from '../../services/fundService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { SkyBandHeader } from '../../components/common/SkyBandHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Loader, ErrorState, Alert, SimulatedNote, StatusBadge } from '../../components/common/index.js';
import { formatMoney, formatNumber, formatDate } from '../../utils/format.js';

const LINE_COLORS = ['#248da2', '#155360', '#e09f00', '#7c3aed'];
const RANGES = ['1M', '3M', '6M', '1Y', 'ALL'];

function fmtCell(value, formatter = formatNumber) {
  if (value === null || value === undefined) return <span className="text-light-700">Not available</span>;
  return formatter(value);
}

function fmtReturn(val) {
  if (val === null || val === undefined) return <span className="text-light-700">Not available</span>;
  const positive = Number(val) >= 0;
  return (
    <span className={`tabular font-semibold ${positive ? 'text-green-600' : 'text-red-600'}`}>
      {positive ? '+' : ''}
      {val}%
    </span>
  );
}

export default function FundCompare() {
  const [searchParams, setSearchParams] = useSearchParams();
  const ids = useMemo(
    () =>
      (searchParams.get('ids') || '')
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean)
        .map(Number)
        .filter(Number.isInteger),
    [searchParams],
  );

  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [range, setRange] = useState('1Y');
  const [seriesState, setSeriesState] = useState({ loading: false, data: [], error: null });

  const loadOptions = useCallback(() => fundService.list({ limit: 60, sort: 'name' }), []);
  const options = useFetch(loadOptions);

  const loadComparison = useCallback(() => (ids.length >= 2 ? fundService.compare(ids) : Promise.resolve(null)), [ids.join(',')]);
  const comparison = useFetch(loadComparison, [ids.join(',')], { immediate: ids.length >= 2 });

  useEffect(() => {
    if (ids.length >= 2) comparison.reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(',')]);

  // Fetch & normalize NAV growth % curve for selected funds
  useEffect(() => {
    let active = true;
    if (ids.length < 2) {
      setSeriesState({ loading: false, data: [], error: null });
      return () => {
        active = false;
      };
    }

    setSeriesState((s) => ({ ...s, loading: true, error: null }));
    Promise.all(ids.map((fid) => fundService.nav(fid, range)))
      .then((results) => {
        if (!active) return;
        const dateMap = new Map();

        results.forEach((res) => {
          const pts = res?.points || [];
          const fundCode = res?.fund?.code || `Fund ${res?.fund?.id}`;
          if (pts.length === 0) return;
          const base = Number(pts[0].nav) || 1;
          pts.forEach((pt) => {
            const iso = String(pt.date).slice(0, 10);
            if (!dateMap.has(iso)) {
              dateMap.set(iso, {
                iso,
                date: new Date(pt.date).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }),
              });
            }
            const pct = Number((((Number(pt.nav) - base) / base) * 100).toFixed(2));
            dateMap.get(iso)[fundCode] = pct;
          });
        });

        const merged = [...dateMap.values()].sort((a, b) => (a.iso < b.iso ? -1 : 1));
        setSeriesState({ loading: false, data: merged, error: null });
      })
      .catch((err) => {
        if (!active) return;
        setSeriesState({ loading: false, data: [], error: err });
      });

    return () => {
      active = false;
    };
  }, [ids.join(','), range]);

  const allFunds = options.data?.items || [];

  const updateIds = (next) => {
    const params = new URLSearchParams();
    if (next.length) params.set('ids', next.join(','));
    setSearchParams(params, { replace: true });
  };

  const toggleFund = (fundId) => {
    const next = ids.includes(fundId) ? ids.filter((x) => x !== fundId) : ids.length < 4 ? [...ids, fundId] : ids;
    updateIds(next);
  };

  const removeFund = (fundId) => {
    updateIds(ids.filter((x) => x !== fundId));
  };

  const loadSamplePair = () => {
    if (allFunds.length >= 2) {
      updateIds(allFunds.slice(0, 3).map((f) => f.id));
    }
  };

  const selectedSummaries = useMemo(
    () =>
      ids.map((id, idx) => {
        const fromComp = comparison.data?.funds?.find((f) => f.id === id);
        const fromOpts = allFunds.find((f) => f.id === id);
        const item = fromComp || fromOpts;
        return {
          id,
          color: LINE_COLORS[idx % LINE_COLORS.length],
          name: item?.name || `Fund #${id}`,
          code: item?.code || '',
          category: item?.category || '',
          amcName: typeof item?.amc === 'string' ? item.amc : item?.amc?.name || '',
          shortCode: item?.amcShortCode || item?.amc?.shortCode || (item?.code || 'FB').slice(0, 3),
          latestNav: item?.latestNav?.nav ?? null,
          return1Y: fromComp?.returns?.['1Y'] ?? null,
        };
      }),
    [ids, comparison.data, allFunds],
  );

  const filteredModalFunds = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allFunds;
    return allFunds.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.code.toLowerCase().includes(q) ||
        (f.amc?.name || '').toLowerCase().includes(q),
    );
  }, [allFunds, search]);

  const slotsRemaining = Math.max(0, 4 - selectedSummaries.length);

  return (
    <div className="bg-light-50 pb-16">
      <SkyBandHeader
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Funds', to: '/funds' },
          { label: 'Compare Mutual Funds' },
        ]}
        badge="Side-by-Side Analysis"
        title="Compare Mutual Funds"
        description="Evaluate up to 4 Bangladeshi mutual funds side-by-side across historical NAV growth, annualized volatility, fees, and asset allocation."
        actions={
          <>
            {allFunds.length >= 2 && ids.length < 2 && (
              <Button onClick={loadSamplePair} className="rounded-xl bg-brand-700 hover:bg-brand-800">
                <Sparkles className="size-4" />
                Quick Compare Top Funds
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={() => setPickerOpen(true)}
              disabled={ids.length >= 4}
              className="rounded-xl bg-white/95"
            >
              <Plus className="size-4" />
              Add Fund ({ids.length}/4)
            </Button>
          </>
        }
      >
        {/* 4 Bini Fund Selection Slots */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {selectedSummaries.map((fund) => (
            <div
              key={fund.id}
              className="relative flex flex-col justify-between rounded-2xl border border-white/80 bg-white/95 p-4 shadow-xs"
            >
              <button
                type="button"
                aria-label={`Remove ${fund.name}`}
                onClick={() => removeFund(fund.id)}
                className="absolute right-3 top-3 rounded-lg p-1 text-light-700 transition hover:bg-light-100 hover:text-dark-900"
              >
                <X className="size-4" />
              </button>

              <div className="pr-7">
                <span
                  className="inline-block size-2.5 rounded-full"
                  style={{ backgroundColor: fund.color }}
                  aria-hidden="true"
                />
                <span className="ml-2 text-[11px] font-semibold uppercase tracking-wide text-light-900">
                  {fund.code || fund.shortCode}
                </span>
                <Link
                  to={`/funds/${fund.id}`}
                  className="mt-1 block line-clamp-2 text-sm font-bold text-dark-900 hover:text-brand-800"
                >
                  {fund.name}
                </Link>
                {fund.amcName && <p className="mt-0.5 truncate text-xs text-light-900">{fund.amcName}</p>}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-light-200 pt-2.5 text-xs">
                <span className="tabular font-semibold text-dark-900">
                  {fund.latestNav !== null ? `NAV ৳${formatNumber(fund.latestNav, 2)}` : fund.category || 'Mutual Fund'}
                </span>
                {fund.return1Y !== null ? fmtReturn(fund.return1Y) : <span className="text-light-700">—</span>}
              </div>
            </div>
          ))}

          {Array.from({ length: slotsRemaining }).map((_, i) => (
            <button
              key={`slot-${i}`}
              type="button"
              onClick={() => setPickerOpen(true)}
              className="flex min-h-[124px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-500/45 bg-white/65 p-4 text-sm font-semibold text-brand-900 transition hover:border-brand-700 hover:bg-white/95"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-brand-100 text-brand-800">
                <Plus className="size-4" />
              </span>
              Add Fund to Compare
            </button>
          ))}
        </div>
      </SkyBandHeader>

      <div className="fb-container mt-8 space-y-6">
        <SimulatedNote>Historical metrics use stored sample NAV data for educational comparison.</SimulatedNote>

        {ids.length < 2 ? (
          <div className="rounded-3xl border border-light-300 bg-white p-8 text-center shadow-card sm:p-12">
            <h2 className="text-xl font-bold text-dark-900">Pick at least two funds to start comparing</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-light-900">
              Click any "+ Add Fund to Compare" card above or auto-load Bangladesh's top mutual funds to inspect normalized performance and holding differences.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button onClick={() => setPickerOpen(true)} className="rounded-xl bg-brand-700 hover:bg-brand-800">
                <Plus className="size-4" />
                Select Funds
              </Button>
              {allFunds.length >= 2 && (
                <Button variant="secondary" onClick={loadSamplePair} className="rounded-xl">
                  <Sparkles className="size-4 text-brand-700" />
                  Quick Compare Top 3
                </Button>
              )}
            </div>
          </div>
        ) : comparison.loading ? (
          <Loader label="Loading mutual fund comparison..." />
        ) : comparison.error ? (
          <ErrorState error={comparison.error} onRetry={comparison.reload} />
        ) : comparison.data ? (
          <>
            {/* Normalized Multi-Line Performance Comparison Chart */}
            <div className="rounded-3xl border border-light-300 bg-white p-6 shadow-card">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-dark-900">Growth Comparison (% Change)</h2>
                  <p className="mt-0.5 text-sm text-light-900">
                    Cumulative NAV return normalized to 0% at the start of the selected timeframe.
                  </p>
                </div>
                <div className="inline-flex flex-wrap gap-1 rounded-xl border border-light-300 bg-light-100 p-1">
                  {RANGES.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setRange(opt)}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                        range === opt ? 'bg-brand-700 text-white shadow-xs' : 'text-dark-700 hover:bg-white'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {seriesState.loading ? (
                <Loader label="Plotting performance comparison..." />
              ) : seriesState.error ? (
                <Alert tone="warn">Could not load NAV chart points right now.</Alert>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={seriesState.data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="#ececec" strokeDasharray="3 4" vertical={false} />
                    <XAxis dataKey="date" stroke="#5a5a5a" tick={{ fill: '#5a5a5a', fontSize: 11 }} tickLine={false} minTickGap={28} />
                    <YAxis
                      stroke="#5a5a5a"
                      tick={{ fill: '#5a5a5a', fontSize: 11 }}
                      tickLine={false}
                      width={52}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: '1px solid #dedede', fontSize: 12 }}
                      formatter={(val, name) => [`${Number(val) >= 0 ? '+' : ''}${val}%`, name]}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    {comparison.data.funds.map((f, idx) => (
                      <Line
                        key={f.id}
                        type="monotone"
                        dataKey={f.code}
                        name={f.name}
                        stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                        strokeWidth={2.5}
                        dot={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Sectioned Bini Tables */}
            {[
              {
                title: 'Fund Details',
                rows: [
                  { label: 'Asset Management Company', render: (f) => f.amc || '—' },
                  { label: 'Category', render: (f) => f.category },
                  { label: 'Fund Type', render: (f) => (f.fundType === 'OPEN_END' ? 'Open-End' : 'Closed-End') },
                  {
                    label: 'Latest NAV',
                    render: (f) =>
                      f.latestNav ? (
                        <span>
                          <strong className="tabular text-dark-900">৳ {formatNumber(f.latestNav.nav, 4)}</strong>
                          <span className="block text-[11px] text-light-900">{formatDate(f.latestNav.navDate)}</span>
                        </span>
                      ) : (
                        <span className="text-light-700">Not available</span>
                      ),
                  },
                  { label: 'Minimum SIP / Investment', render: (f) => <span className="tabular font-medium">{formatMoney(f.minInvestment)}</span> },
                  { label: 'Assets Under Management (AUM)', render: (f) => (f.aum === null ? <span className="text-light-700">Not available</span> : <span className="tabular font-medium">{formatMoney(f.aum, { compact: true })}</span>) },
                ],
              },
              {
                title: 'Returns & Risk Metrics',
                rows: [
                  { label: '1M NAV Return', render: (f) => fmtReturn(f.returns?.['1M']) },
                  { label: '6M NAV Return', render: (f) => fmtReturn(f.returns?.['6M']) },
                  { label: '1Y NAV Return', render: (f) => fmtReturn(f.returns?.['1Y']) },
                  { label: 'Volatility (1Y Annualised)', render: (f) => fmtCell(f.volatility1Y, (v) => `${v}%`) },
                  { label: 'Max Drawdown (1Y)', render: (f) => fmtCell(f.maxDrawdown1Y, (v) => `${v}%`) },
                  { label: 'Risk Profile', render: (f) => <StatusBadge status={f.riskLevel} /> },
                ],
              },
              {
                title: 'Fees & Holding Analysis',
                rows: [
                  { label: 'Expense Ratio', render: (f) => fmtCell(f.expenseRatio, (v) => `${v}%`) },
                  { label: 'Exit Load', render: (f) => (f.exitLoad === null || f.exitLoad === undefined ? '0%' : `${Number(f.exitLoad).toFixed(2)}%`) },
                  {
                    label: 'Asset Allocation (Equity / Bonds / Cash)',
                    render: (f) => {
                      const eq = f.equityPct ?? 0;
                      const bd = f.bondsPct ?? 0;
                      const ca = f.cashPct ?? Math.max(0, 100 - eq - bd);
                      if (f.equityPct == null && f.bondsPct == null && f.cashPct == null) {
                        return <span className="text-light-700">Not available</span>;
                      }
                      return (
                        <div className="space-y-1.5">
                          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-light-100">
                            <div style={{ width: `${eq}%`, backgroundColor: '#155360' }} />
                            <div style={{ width: `${bd}%`, backgroundColor: '#2eb4cf' }} />
                            <div style={{ width: `${ca}%`, backgroundColor: '#76d9ed' }} />
                          </div>
                          <div className="flex flex-wrap gap-x-2 text-[11px] text-light-900">
                            <span>Eq {eq}%</span>
                            <span>·</span>
                            <span>Bond {bd}%</span>
                            <span>·</span>
                            <span>Cash {ca}%</span>
                          </div>
                        </div>
                      );
                    },
                  },
                ],
              },
            ].map((section) => (
              <div key={section.title} className="overflow-hidden rounded-2xl border border-light-300 bg-white shadow-card">
                <div className="border-b border-light-300 bg-light-100 px-5 py-3.5">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-dark-900">{section.title}</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-light-200 bg-light-75">
                        <th className="w-56 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-light-900">Metric</th>
                        {comparison.data.funds.map((fund, idx) => (
                          <th key={fund.id} className="px-4 py-3 text-xs font-semibold text-dark-900">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="size-2 rounded-full" style={{ backgroundColor: LINE_COLORS[idx % LINE_COLORS.length] }} />
                              <Link to={`/funds/${fund.id}`} className="hover:text-brand-800 hover:underline">
                                {fund.name}
                              </Link>
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-200">
                      {section.rows.map((row) => (
                        <tr key={row.label} className="odd:bg-white even:bg-light-75/50">
                          <th scope="row" className="px-5 py-3.5 text-left text-xs font-semibold text-light-900">
                            {row.label}
                          </th>
                          {comparison.data.funds.map((fund) => (
                            <td key={`${row.label}-${fund.id}`} className="px-4 py-3.5 text-dark-900">
                              {row.render(fund)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

            {/* Completeness & Methodology Notes */}
            <div className="rounded-2xl border border-light-300 bg-white p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 size-5 shrink-0 text-brand-700" />
                <div>
                  <h3 className="text-base font-bold text-dark-900">Notes and data methodology</h3>
                  {comparison.data.notes.length ? (
                    <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-amber-800">
                      {comparison.data.notes.map((note) => (
                        <li key={note}>{note}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1.5 text-sm text-light-900">All selected funds have complete comparable data across all metrics.</p>
                  )}
                  <dl className="mt-4 space-y-1.5 text-xs text-light-900">
                    {Object.entries(comparison.data.metricsDefinition).map(([key, value]) => (
                      <div key={key}>
                        <dt className="inline font-semibold capitalize text-dark-900">{key}: </dt>
                        <dd className="inline">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-3 text-xs font-medium text-amber-800">{comparison.data.disclaimer}</p>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>

      {/* Add / Pick Funds Modal */}
      <Modal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Select Mutual Funds to Compare"
        description={`Choose between 2 and 4 funds (${ids.length}/4 currently selected).`}
        footer={
          <Button onClick={() => setPickerOpen(false)} className="rounded-xl bg-brand-700 hover:bg-brand-800">
            Done
          </Button>
        }
      >
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-light-700" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search fund name, code, or AMC..."
              className="w-full rounded-xl border border-light-400 bg-white py-2.5 pl-9 pr-3 text-sm text-dark-900 focus:border-brand-700 focus:outline-none"
            />
          </div>
          <div className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
            {options.loading && <Loader label="Loading funds..." />}
            {filteredModalFunds.map((fund) => {
              const checked = ids.includes(fund.id);
              const disabled = !checked && ids.length >= 4;
              return (
                <label
                  key={fund.id}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${
                    checked
                      ? 'border-brand-600 bg-brand-100/40'
                      : disabled
                      ? 'cursor-not-allowed border-light-200 opacity-50'
                      : 'border-light-200 hover:bg-light-75'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggleFund(fund.id)}
                      className="size-4 accent-brand-700"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-dark-900">{fund.name}</p>
                      <p className="text-xs text-light-900">
                        {fund.code} · {fund.amc?.name || 'AMC'} · {fund.category}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={fund.riskLevel} />
                </label>
              );
            })}
          </div>
        </div>
      </Modal>
    </div>
  );
}
