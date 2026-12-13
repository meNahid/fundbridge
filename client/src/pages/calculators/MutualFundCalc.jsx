import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ArrowUpRight, Info } from 'lucide-react';
import { MoneyField, RangeRow, SectionCard, calcLumpsumFv, calcSipFv } from './calcPrimitives.jsx';
import { formatMoney } from '../../utils/format.js';

const MODES = [
  { id: 'sip', label: 'Monthly (SIP)' },
  { id: 'lumpsum', label: 'One Time' },
  { id: 'combo', label: 'One Time + SIP' },
];

export default function MutualFundCalc({ funds = [] }) {
  const [mode, setMode] = useState('sip');
  const [cadence, setCadence] = useState('once'); // 'once' | 'stepup'
  const [selectedFundId, setSelectedFundId] = useState('');
  const [lumpsum, setLumpsum] = useState(200000);
  const [monthly, setMonthly] = useState(10000);
  const [years, setYears] = useState(10);
  const [annualReturn, setAnnualReturn] = useState(14.5);
  const [stepUpPct, setStepUpPct] = useState(10);

  const selectedFund = useMemo(
    () => funds.find((f) => String(f.id) === String(selectedFundId)) || null,
    [funds, selectedFundId],
  );

  const handleSelectFund = (id) => {
    setSelectedFundId(id);
    const match = funds.find((f) => String(f.id) === String(id));
    if (match) {
      const rate = match.return1Y && match.return1Y >= 6 && match.return1Y <= 25 ? Number(match.return1Y) : 14;
      setAnnualReturn(Number(rate.toFixed(1)));
    }
  };

  const results = useMemo(() => {
    const startLump = mode === 'sip' ? 0 : lumpsum;
    const baseMonthly = mode === 'lumpsum' ? 0 : monthly;
    const yearlyStep = cadence === 'stepup' ? stepUpPct / 100 : 0;

    let totalInvested = startLump;
    let corpus = startLump;
    const yearly = [];
    const monthlyRate = annualReturn / 100 / 12;

    for (let y = 1; y <= years; y += 1) {
      const yearMonthly = baseMonthly * Math.pow(1 + yearlyStep, y - 1);
      for (let m = 1; m <= 12; m += 1) {
        corpus = (corpus + yearMonthly) * (1 + monthlyRate);
        totalInvested += yearMonthly;
      }
      yearly.push({
        year: `Y${y}`,
        invested: Math.round(totalInvested),
        gains: Math.max(0, Math.round(corpus - totalInvested)),
        total: Math.round(corpus),
      });
    }

    // Double check pure baseline formula when step-up is off
    const pureBaseline =
      yearlyStep === 0
        ? Math.round(
            (startLump > 0 ? calcLumpsumFv(startLump, annualReturn, years) : 0) +
              (baseMonthly > 0 ? calcSipFv(baseMonthly, annualReturn, years) : 0),
          )
        : Math.round(corpus);

    const totalValue = yearly[yearly.length - 1]?.total ?? pureBaseline;
    const estGains = Math.max(0, totalValue - Math.round(totalInvested));
    const annualContribution = Math.min(500000, Math.round(baseMonthly * 12 + (years === 1 ? startLump : 0)));
    const estAnnualTaxRebate = Math.round(annualContribution * 0.15);

    return {
      totalValue,
      invested: Math.round(totalInvested),
      gains: estGains,
      estAnnualTaxRebate,
      yearly,
    };
  }, [mode, cadence, lumpsum, monthly, years, annualReturn, stepUpPct]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start">
      {/* Left Controls */}
      <div className="space-y-6">
        <SectionCard
          title="Configure Your Mutual Fund Plan"
          subtitle="Pick a real FundBridge mutual fund or test your own expected return rate and horizon."
        >
          {/* Investment Mode Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-light-300 bg-light-100 p-1">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                    mode === m.id ? 'bg-white text-dark-900 shadow-xs' : 'text-light-900 hover:text-dark-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {mode !== 'lumpsum' && (
              <div className="inline-flex rounded-xl border border-light-300 bg-light-100 p-1">
                {[
                  { id: 'once', label: 'Fixed SIP' },
                  { id: 'stepup', label: 'Annual Step-Up' },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCadence(c.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      cadence === c.id ? 'bg-brand-700 text-white' : 'text-dark-700 hover:bg-white'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Live MySQL Fund Picker */}
          <div className="mt-5">
            <label className="mb-1.5 block text-xs font-semibold text-dark-900 sm:text-sm">
              Optional: Benchmark against a FundBridge Mutual Fund (MySQL Live)
            </label>
            <select
              value={selectedFundId}
              onChange={(e) => handleSelectFund(e.target.value)}
              className="w-full rounded-xl border border-light-400 bg-white px-3.5 py-2.5 text-sm text-dark-900 focus:border-brand-700 focus:outline-none"
            >
              <option value="">Custom return assumption ({annualReturn}% p.a.)</option>
              {funds.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} — {f.category} {f.return1Y ? `(${f.return1Y}% stored 1Y NAV change)` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Monetary Inputs */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {(mode === 'lumpsum' || mode === 'combo') && (
              <MoneyField
                label="One-Time Lumpsum Amount"
                value={lumpsum}
                onChange={setLumpsum}
                min={5000}
                step={10000}
              />
            )}
            {(mode === 'sip' || mode === 'combo') && (
              <MoneyField
                label="Monthly SIP Amount"
                value={monthly}
                onChange={setMonthly}
                min={500}
                step={500}
              />
            )}
          </div>

          <div className="mt-6 space-y-5">
            <RangeRow
              label="Expected Annual Return"
              value={annualReturn}
              displayValue={`${annualReturn}% p.a.`}
              min={5}
              max={24}
              step={0.5}
              onChange={setAnnualReturn}
              minLabel="5% (Conservative)"
              maxLabel="24% (Aggressive)"
            />

            <RangeRow
              label="Investment Duration"
              value={years}
              displayValue={`${years} Years`}
              min={1}
              max={30}
              step={1}
              onChange={setYears}
              minLabel="1 Year"
              maxLabel="30 Years"
            />

            {mode !== 'lumpsum' && cadence === 'stepup' && (
              <RangeRow
                label="Annual SIP Step-Up"
                value={stepUpPct}
                displayValue={`+${stepUpPct}% / yr`}
                min={2}
                max={25}
                step={1}
                onChange={setStepUpPct}
                minLabel="2% / yr"
                maxLabel="25% / yr"
              />
            )}
          </div>
        </SectionCard>

        {/* Stacked Growth Chart */}
        <SectionCard title="Year-by-Year Compounding Growth" subtitle="How your total capital and market earnings scale annually.">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={results.yearly} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#ececec" strokeDasharray="3 4" vertical={false} />
              <XAxis dataKey="year" stroke="#5a5a5a" tick={{ fill: '#5a5a5a', fontSize: 11 }} tickLine={false} />
              <YAxis
                stroke="#5a5a5a"
                tick={{ fill: '#5a5a5a', fontSize: 11 }}
                tickLine={false}
                width={66}
                tickFormatter={(v) => `৳${v >= 100000 ? `${(v / 100000).toFixed(1)}L` : Math.round(v / 1000) + 'K'}`}
              />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #dedede', fontSize: 12 }}
                formatter={(v) => formatMoney(v)}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="invested" stackId="a" name="Principal Invested" fill="#155360" radius={[0, 0, 4, 4]} />
              <Bar dataKey="gains" stackId="a" name="Estimated Gain" fill="#33c6e4" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>

        {/* Bini Formula Breakdown */}
        <div className="rounded-2xl border border-light-300 bg-white p-5 text-xs leading-relaxed text-light-900">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 size-4 shrink-0 text-brand-700" />
            <div>
              <p className="font-semibold text-dark-900">How this projection is calculated</p>
              <p className="mt-1">
                Monthly SIP compounding uses <code className="rounded bg-light-100 px-1.5 py-0.5 text-dark-900">FV = P × [((1+i)^n − 1) / i] × (1+i)</code> where{' '}
                <em>i = r / 12</em> and <em>n = years × 12</em>. Projections assume constant return and do not guarantee market performance.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sticky Bini Cyan Result Panel */}
      <div className="space-y-4 lg:sticky lg:top-28">
        <div className="rounded-3xl bg-brand-500 p-6 text-white shadow-plate sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-100">
            Projected Wealth in {years} {years === 1 ? 'Year' : 'Years'}
          </p>
          <p className="tabular mt-2 text-4xl font-bold tracking-tight text-white">
            {formatMoney(results.totalValue)}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/25 pt-5 text-xs">
            <div className="rounded-2xl bg-white/15 px-3.5 py-3 backdrop-blur-sm">
              <span className="block text-white/80">Total Invested</span>
              <span className="tabular mt-1 block text-base font-bold text-white">{formatMoney(results.invested)}</span>
            </div>
            <div className="rounded-2xl bg-white/15 px-3.5 py-3 backdrop-blur-sm">
              <span className="block text-white/80">Estimated Gain</span>
              <span className="tabular mt-1 block text-base font-bold text-white">+{formatMoney(results.gains)}</span>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-dark-900/20 px-4 py-3 text-xs text-white/95">
            <span>Est. Annual BD Tax Rebate (up to 15%): </span>
            <strong className="tabular font-bold">{formatMoney(results.estAnnualTaxRebate)}</strong>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            {selectedFund ? (
              <Link
                to={`/funds/${selectedFund.id}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-dark-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-dark-800"
              >
                Inspect {selectedFund.name}
                <ArrowUpRight className="size-4" />
              </Link>
            ) : (
              <Link
                to="/funds"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-dark-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-dark-800"
              >
                Browse Mutual Funds
                <ArrowUpRight className="size-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
