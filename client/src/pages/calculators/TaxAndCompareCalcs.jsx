import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
import { ArrowUpRight, Award, Printer, ShieldCheck } from 'lucide-react';
import { MoneyField, RangeRow, SectionCard, calcLumpsumFv, calcSipFv } from './calcPrimitives.jsx';
import { formatMoney } from '../../utils/format.js';

const TAX_CATEGORIES = [
  { id: 'general', label: 'General Taxpayer', exemption: 350000 },
  { id: 'woman_senior', label: 'Woman / Senior (65+)', exemption: 400000 },
  { id: 'disabled', label: 'Physically Challenged', exemption: 475000 },
  { id: 'freedom_fighter', label: 'Gazetted Freedom Fighter', exemption: 500000 },
];

const TAX_ZONES = [
  { id: 'dhaka_ctg', label: 'Dhaka / Chattogram City Corp.', minTax: 5000 },
  { id: 'other_city', label: 'Other City Corporation', minTax: 4000 },
  { id: 'district', label: 'District / Outside City Corp.', minTax: 3000 },
];

export function TaxCalculatorView({ funds = [] }) {
  const [categoryId, setCategoryId] = useState('general');
  const [zoneId, setZoneId] = useState('dhaka_ctg');
  const [annualSalary, setAnnualSalary] = useState(1400000);
  const [otherIncome, setOtherIncome] = useState(120000);
  const [mfInvestment, setMfInvestment] = useState(250000);
  const [otherEligible, setOtherEligible] = useState(100000);

  const category = TAX_CATEGORIES.find((c) => c.id === categoryId) || TAX_CATEGORIES[0];
  const zone = TAX_ZONES.find((z) => z.id === zoneId) || TAX_ZONES[0];

  const calc = useMemo(() => {
    const totalSalary = Math.max(0, annualSalary);
    // Finance Act BD rule: lower of 1/3rd of salary income or ৳4,50,000 is exempted
    const salaryExemption = Math.min(Math.round(totalSalary / 3), 450000);
    const taxableIncome = Math.max(0, totalSalary - salaryExemption + Math.max(0, otherIncome));

    const slabDefs = [
      { label: `First ৳${(category.exemption / 100000).toFixed(2)}L`, cap: category.exemption, rate: 0 },
      { label: 'Next ৳1,00,000', cap: 100000, rate: 0.05 },
      { label: 'Next ৳4,00,000', cap: 400000, rate: 0.1 },
      { label: 'Next ৳5,00,000', cap: 500000, rate: 0.15 },
      { label: 'Next ৳5,00,000', cap: 500000, rate: 0.2 },
      { label: 'Remaining Balance', cap: Infinity, rate: 0.25 },
    ];

    let remaining = taxableIncome;
    let grossTax = 0;
    const slabs = slabDefs.map((s) => {
      const amount = remaining > 0 ? Math.min(remaining, s.cap) : 0;
      const tax = Math.round(amount * s.rate);
      remaining = Math.max(0, remaining - amount);
      grossTax += tax;
      return { ...s, taxablePortion: amount, tax };
    });

    // BD mutual fund investment rebate limit up to ৳5,00,000 per Finance Act
    const eligibleMf = Math.min(500000, Math.max(0, mfInvestment));
    const totalEligible = eligibleMf + Math.max(0, otherEligible);

    // Allowable Tax Rebate = lowest of: 3% of taxable income, 15% of eligible investment, ৳10,00,000
    const maxRebateAllowed = taxableIncome > category.exemption
      ? Math.min(Math.round(taxableIncome * 0.03), Math.round(totalEligible * 0.15), 1000000)
      : 0;

    const actualRebate = Math.min(grossTax, maxRebateAllowed);
    let netTax = Math.max(0, grossTax - actualRebate);
    if (taxableIncome > category.exemption && netTax < zone.minTax) {
      netTax = zone.minTax;
    }

    const totalGross = totalSalary + Math.max(0, otherIncome);
    const effectiveRate = totalGross > 0 ? ((netTax / totalGross) * 100).toFixed(2) : '0.00';

    return {
      totalGross,
      salaryExemption,
      taxableIncome,
      slabs,
      grossTax,
      actualRebate,
      netTax,
      monthlyTds: Math.round(netTax / 12),
      effectiveRate,
    };
  }, [annualSalary, otherIncome, mfInvestment, otherEligible, category, zone]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start">
      <div className="space-y-6">
        <SectionCard
          number="1"
          title="Taxpayer Category & City Zone"
          subtitle="Bangladesh Finance Act AY 2026-27 thresholds & minimum tax slabs."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-dark-900">Taxpayer Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-light-400 bg-white px-3.5 py-2.5 text-sm font-medium text-dark-900 focus:border-brand-700 focus:outline-none"
              >
                {TAX_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-dark-900">Residential / Filing Zone</label>
              <select
                value={zoneId}
                onChange={(e) => setZoneId(e.target.value)}
                className="w-full rounded-xl border border-light-400 bg-white px-3.5 py-2.5 text-sm font-medium text-dark-900 focus:border-brand-700 focus:outline-none"
              >
                {TAX_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.label} (Min ৳{z.minTax.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          number="2"
          title="Annual Income & Eligible Mutual Fund Rebate"
          subtitle="1/3rd of salary (up to ৳4,50,000) is excluded automatically under Bangladesh tax rules."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <MoneyField
              label="Annual Gross Salary"
              value={annualSalary}
              onChange={setAnnualSalary}
              step={25000}
            />
            <MoneyField
              label="Other Annual Taxable Income"
              value={otherIncome}
              onChange={setOtherIncome}
              step={10000}
            />
            <MoneyField
              label="Mutual Fund Investment (up to ৳5L)"
              hint="Rebate eligible"
              value={mfInvestment}
              onChange={setMfInvestment}
              step={10000}
            />
            <MoneyField
              label="Other Eligible Investments (DPS / Sanchaypatra)"
              value={otherEligible}
              onChange={setOtherEligible}
              step={10000}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-light-900">
            <span>Quick set Mutual Fund investment:</span>
            {[100000, 250000, 500000].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setMfInvestment(v)}
                className={`rounded-full border px-3 py-1 font-semibold transition ${
                  mfInvestment === v ? 'border-brand-700 bg-brand-100 text-brand-900' : 'border-light-300 bg-light-75 hover:bg-white'
                }`}
              >
                ৳{(v / 100000).toFixed(1)}L
              </button>
            ))}
          </div>
        </SectionCard>

        {/* Slab Table */}
        <SectionCard title="Slab-by-Slab Income Tax Breakdown" subtitle={`Taxable Income after ৳${calc.salaryExemption.toLocaleString()} salary exemption: ${formatMoney(calc.taxableIncome)}`}>
          <div className="overflow-hidden rounded-2xl border border-light-200">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-light-100 text-xs font-semibold uppercase tracking-wide text-light-900">
                  <th className="px-4 py-3">Tax Slab</th>
                  <th className="px-4 py-3 text-right">Taxable Portion</th>
                  <th className="px-4 py-3 text-center">Rate</th>
                  <th className="px-4 py-3 text-right">Slab Tax</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-200">
                {calc.slabs.map((s) => (
                  <tr key={s.label} className="odd:bg-white even:bg-light-75/60">
                    <td className="px-4 py-3 font-medium text-dark-900">{s.label}</td>
                    <td className="tabular px-4 py-3 text-right text-dark-700">{formatMoney(s.taxablePortion)}</td>
                    <td className="tabular px-4 py-3 text-center font-semibold text-brand-900">{Math.round(s.rate * 100)}%</td>
                    <td className="tabular px-4 py-3 text-right font-semibold text-dark-900">{formatMoney(s.tax)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>

      {/* Sticky Cyan Tax Summary */}
      <div className="space-y-4 lg:sticky lg:top-28">
        <div className="rounded-3xl bg-brand-500 p-6 text-white shadow-plate sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
              <ShieldCheck className="size-3.5" />
              AY 2026-27 Estimate
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded-lg bg-white/20 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/30"
            >
              <Printer className="size-3.5" />
              Print
            </button>
          </div>

          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-brand-100">Net Annual Income Tax Payable</p>
          <p className="tabular mt-1 text-4xl font-bold text-white">{formatMoney(calc.netTax)}</p>
          <p className="mt-1 text-xs text-white/90">
            Estimated Monthly TDS: <strong className="tabular font-bold">{formatMoney(calc.monthlyTds)}</strong> · Effective Rate:{' '}
            <strong className="tabular font-bold">{calc.effectiveRate}%</strong>
          </p>

          <div className="mt-5 space-y-2.5 border-t border-white/25 pt-4 text-xs sm:text-sm">
            <div className="flex justify-between">
              <span className="text-white/85">Taxable Income</span>
              <span className="tabular font-bold">{formatMoney(calc.taxableIncome)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/85">Gross Tax Before Rebate</span>
              <span className="tabular font-bold">{formatMoney(calc.grossTax)}</span>
            </div>
            <div className="flex justify-between text-yellow-200">
              <span>Investment Tax Rebate Saved</span>
              <span className="tabular font-bold">-{formatMoney(calc.actualRebate)}</span>
            </div>
          </div>

          {funds.length > 0 && (
            <Link
              to={`/funds/${funds[0].id}`}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-dark-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-dark-800"
            >
              Save Tax via {funds[0].name}
              <ArrowUpRight className="size-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export function InvestmentCompareView({ funds = [] }) {
  const [mode, setMode] = useState('sip'); // 'lumpsum' | 'sip'
  const [amount, setAmount] = useState(15000);
  const [years, setYears] = useState(8);
  const [selectedFundId, setSelectedFundId] = useState('');
  const [mfReturn, setMfReturn] = useState(14.5);
  const [fdrRate, setFdrRate] = useState(8.5);
  const [dpsRate, setDpsRate] = useState(9.0);
  const [sanchayRate, setSanchayRate] = useState(11.5);
  const [applySourceTax, setApplySourceTax] = useState(true);

  const handleFundPick = (id) => {
    setSelectedFundId(id);
    const f = funds.find((item) => String(item.id) === String(id));
    if (f?.return1Y && f.return1Y >= 6) {
      setMfReturn(Number(Number(f.return1Y).toFixed(1)));
    }
  };

  const results = useMemo(() => {
    // Bank FDR / DPS face 10% AIT on interest with TIN; Sanchayapatra 10% source tax on interest
    const fdrEffective = applySourceTax ? fdrRate * 0.9 : fdrRate;
    const dpsEffective = applySourceTax ? dpsRate * 0.9 : dpsRate;
    const sanchayEffective = applySourceTax ? sanchayRate * 0.9 : sanchayRate;
    const mfEffective = mfReturn; // Individual MF unit capital gains enjoy BD favorable treatment

    const computeSeries = (ratePct) => (mode === 'sip' ? calcSipFv(amount, ratePct, years) : calcLumpsumFv(amount, ratePct, years));

    const options = [
      { id: 'mf', label: 'Mutual Fund (SIP / Growth)', headline: mfReturn, effective: mfEffective, value: Math.round(computeSeries(mfEffective)), color: '#248da2', badge: 'Tax Rebate + Compounding' },
      { id: 'sanchay', label: 'Sanchayapatra', headline: sanchayRate, effective: sanchayEffective, value: Math.round(computeSeries(sanchayEffective)), color: '#155360', badge: '10% Source Tax on Profit' },
      { id: 'dps', label: 'Bank DPS', headline: dpsRate, effective: dpsEffective, value: Math.round(computeSeries(dpsEffective)), color: '#e09f00', badge: '10% AIT on Profit' },
      { id: 'fdr', label: 'Bank FDR', headline: fdrRate, effective: fdrEffective, value: Math.round(computeSeries(fdrEffective)), color: '#7c3aed', badge: '10% AIT on Interest' },
    ];

    const winner = [...options].sort((a, b) => b.value - a.value)[0];
    const fdrBaseline = options.find((o) => o.id === 'fdr')?.value || 0;
    const extraVsFdr = Math.max(0, winner.value - fdrBaseline);

    const chartData = [];
    for (let y = 1; y <= years; y += 1) {
      const fv = (rate) => Math.round(mode === 'sip' ? calcSipFv(amount, rate, y) : calcLumpsumFv(amount, rate, y));
      chartData.push({
        year: `Y${y}`,
        MutualFund: fv(mfEffective),
        Sanchayapatra: fv(sanchayEffective),
        BankDPS: fv(dpsEffective),
        BankFDR: fv(fdrEffective),
      });
    }

    return { options, winner, extraVsFdr, chartData, invested: mode === 'sip' ? amount * 12 * years : amount };
  }, [mode, amount, years, mfReturn, fdrRate, dpsRate, sanchayRate, applySourceTax]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start">
      <div className="space-y-6">
        <SectionCard title="Compare Investment Instruments After Tax" subtitle="Test lump-sum or monthly savings against Bangladesh's most popular instruments.">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-light-300 bg-light-100 p-1">
              {[
                { id: 'sip', label: 'Monthly Contribution' },
                { id: 'lumpsum', label: 'One-Time Lumpsum' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMode(m.id);
                    setAmount(m.id === 'sip' ? 15000 : 500000);
                  }}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                    mode === m.id ? 'bg-white text-dark-900 shadow-xs' : 'text-light-900 hover:text-dark-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-dark-900">
              <input
                type="checkbox"
                checked={applySourceTax}
                onChange={(e) => setApplySourceTax(e.target.checked)}
                className="size-4 accent-brand-700"
              />
              Deduct 10% BD Source Tax (AIT)
            </label>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <MoneyField
              label={mode === 'sip' ? 'Monthly Investment' : 'One-Time Amount'}
              value={amount}
              onChange={setAmount}
              step={mode === 'sip' ? 1000 : 25000}
            />
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-dark-900 sm:text-sm">Benchmark Mutual Fund (Live DB)</label>
              <select
                value={selectedFundId}
                onChange={(e) => handleFundPick(e.target.value)}
                className="w-full rounded-xl border border-light-400 bg-white px-3.5 py-2.5 text-sm text-dark-900 focus:border-brand-700 focus:outline-none"
              >
                <option value="">Custom Mutual Fund ({mfReturn}%)</option>
                {funds.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.return1Y ? `${f.return1Y}%` : 'Est. 14%'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MoneyField label="Mutual Fund %" prefix="" suffix="% p.a." value={mfReturn} onChange={setMfReturn} min={1} step={0.5} />
            <MoneyField label="Sanchayapatra %" prefix="" suffix="% p.a." value={sanchayRate} onChange={setSanchayRate} min={1} step={0.5} />
            <MoneyField label="Bank DPS %" prefix="" suffix="% p.a." value={dpsRate} onChange={setDpsRate} min={1} step={0.5} />
            <MoneyField label="Bank FDR %" prefix="" suffix="% p.a." value={fdrRate} onChange={setFdrRate} min={1} step={0.5} />
          </div>

          <div className="mt-5">
            <RangeRow
              label="Comparison Horizon"
              value={years}
              displayValue={`${years} Years`}
              min={1}
              max={25}
              onChange={setYears}
              minLabel="1 Year"
              maxLabel="25 Years"
            />
          </div>
        </SectionCard>

        {/* Headline vs Effective After-Tax Cards */}
        <div className="grid gap-3 sm:grid-cols-2">
          {results.options.map((opt) => (
            <div key={opt.id} className="rounded-2xl border border-light-300 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-bold text-dark-900">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: opt.color }} />
                  {opt.label}
                </span>
                <span className="rounded-full bg-light-100 px-2.5 py-0.5 text-[11px] font-medium text-light-900">{opt.badge}</span>
              </div>
              <p className="tabular mt-2 text-2xl font-bold text-dark-900">{formatMoney(opt.value)}</p>
              <p className="mt-1 text-xs text-light-900">
                Headline: <strong className="tabular text-dark-900">{opt.headline.toFixed(1)}%</strong> · After-tax effective:{' '}
                <strong className="tabular text-brand-800">{opt.effective.toFixed(2)}%</strong>
              </p>
            </div>
          ))}
        </div>

        {/* Multi-Line Chart */}
        <SectionCard title="Wealth Trajectory Comparison" subtitle="After-tax compounded trajectory over your chosen timeframe.">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={results.chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#ececec" strokeDasharray="3 4" vertical={false} />
              <XAxis dataKey="year" stroke="#5a5a5a" tick={{ fill: '#5a5a5a', fontSize: 11 }} tickLine={false} />
              <YAxis
                stroke="#5a5a5a"
                tick={{ fill: '#5a5a5a', fontSize: 11 }}
                tickLine={false}
                width={66}
                tickFormatter={(v) => `৳${v >= 100000 ? `${(v / 100000).toFixed(1)}L` : Math.round(v / 1000) + 'K'}`}
              />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #dedede', fontSize: 12 }} formatter={(v) => formatMoney(v)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="MutualFund" name="Mutual Fund" stroke="#248da2" strokeWidth={2.8} dot={false} />
              <Line type="monotone" dataKey="Sanchayapatra" name="Sanchayapatra" stroke="#155360" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="BankDPS" name="Bank DPS" stroke="#e09f00" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="BankFDR" name="Bank FDR" stroke="#7c3aed" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </SectionCard>
      </div>

      {/* Sticky Cyan Winner Summary */}
      <div className="space-y-4 lg:sticky lg:top-28">
        <div className="rounded-3xl bg-brand-500 p-6 text-white shadow-plate sm:p-7">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
            <Award className="size-3.5" />
            Best After-Tax Outcome
          </span>
          <h3 className="mt-3 text-xl font-bold text-white">{results.winner.label}</h3>
          <p className="tabular mt-1 text-4xl font-bold text-white">{formatMoney(results.winner.value)}</p>
          <p className="mt-2 text-xs text-white/90">
            Outperforms standard Bank FDR by <strong className="tabular font-bold">+{formatMoney(results.extraVsFdr)}</strong> after tax over {years}{' '}
            years.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/25 pt-4 text-xs">
            <div className="rounded-2xl bg-white/15 px-3.5 py-3">
              <span className="block text-white/80">Total Capital Put In</span>
              <span className="tabular mt-1 block text-base font-bold">{formatMoney(results.invested)}</span>
            </div>
            <div className="rounded-2xl bg-white/15 px-3.5 py-3">
              <span className="block text-white/80">After-Tax CAGR</span>
              <span className="tabular mt-1 block text-base font-bold">{results.winner.effective.toFixed(2)}%</span>
            </div>
          </div>

          <Link
            to="/funds"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-dark-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-dark-800"
          >
            Start Mutual Fund Plan
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
