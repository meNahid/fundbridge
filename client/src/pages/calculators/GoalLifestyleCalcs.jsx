import { useMemo, useState } from 'react';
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
import { Star, ShieldCheck } from 'lucide-react';
import { MoneyField, RangeRow, SaveViaFundCard, SectionCard, calcEmi } from './calcPrimitives.jsx';
import { formatMoney } from '../../utils/format.js';

const COUNTRIES = [
  { id: 'usa', name: 'United States', flag: 'US', currency: '$', fxBdt: 122, tuition: 28000, living: 16500, travel: 2500 },
  { id: 'uk', name: 'United Kingdom', flag: 'UK', currency: '£', fxBdt: 155, tuition: 21000, living: 14500, travel: 2200 },
  { id: 'canada', name: 'Canada', flag: 'CA', currency: 'C$', fxBdt: 89, tuition: 26000, living: 15000, travel: 2200 },
  { id: 'australia', name: 'Australia', flag: 'AU', currency: 'A$', fxBdt: 80, tuition: 32000, living: 19500, travel: 2400 },
  { id: 'germany', name: 'Germany', flag: 'DE', currency: '€', fxBdt: 131, tuition: 3500, living: 12000, travel: 1800 },
];

export function StudyAbroadCalcView({ funds = [] }) {
  const [countryId, setCountryId] = useState('usa');
  const [degree, setDegree] = useState('masters'); // 'bachelors' | 'masters'
  const [durationYrs, setDurationYrs] = useState(2);
  const [fxBdt, setFxBdt] = useState(122);
  const [tuitionFx, setTuitionFx] = useState(28000);
  const [livingFx, setLivingFx] = useState(16500);
  const [travelFx, setTravelFx] = useState(2500);
  const [yearsUntilStart, setYearsUntilStart] = useState(3);
  const [inflationPct, setInflationPct] = useState(4.5);
  const [depreciationPct, setDepreciationPct] = useState(3.0);
  const [scholarshipPct, setScholarshipPct] = useState(15);
  const [existingSavings, setExistingSavings] = useState(1200000);

  const country = COUNTRIES.find((c) => c.id === countryId) || COUNTRIES[0];

  const selectCountry = (c) => {
    setCountryId(c.id);
    setFxBdt(c.fxBdt);
    setTuitionFx(c.tuition);
    setLivingFx(c.living);
    setTravelFx(c.travel);
  };

  const selectDegree = (deg) => {
    setDegree(deg);
    setDurationYrs(deg === 'bachelors' ? 4 : 2);
  };

  const calc = useMemo(() => {
    let totalTuitionBdt = 0;
    let totalLivingBdt = 0;
    let totalTravelBdt = 0;
    const yearlyRows = [];

    for (let i = 0; i < durationYrs; i += 1) {
      const yFromNow = yearsUntilStart + i;
      const inflFactor = Math.pow(1 + inflationPct / 100, yFromNow);
      const projectedFx = fxBdt * Math.pow(1 + depreciationPct / 100, yFromNow);

      const netTuitionFx = tuitionFx * (1 - scholarshipPct / 100) * inflFactor;
      const netLivingFx = livingFx * inflFactor;
      const netTravelFx = travelFx * inflFactor;

      const tBdt = Math.round(netTuitionFx * projectedFx);
      const lBdt = Math.round(netLivingFx * projectedFx);
      const trBdt = Math.round(netTravelFx * projectedFx);

      totalTuitionBdt += tBdt;
      totalLivingBdt += lBdt;
      totalTravelBdt += trBdt;

      yearlyRows.push({
        year: `Year ${i + 1}`,
        Tuition: tBdt,
        Living: lBdt,
        Travel: trBdt,
      });
    }

    const totalCostBdt = totalTuitionBdt + totalLivingBdt + totalTravelBdt;
    const visaYearOneBdt = yearlyRows[0] ? yearlyRows[0].Tuition + yearlyRows[0].Living + yearlyRows[0].Travel : 0;
    const tuitionPct = totalCostBdt > 0 ? Math.round((totalTuitionBdt / totalCostBdt) * 100) : 0;
    const livingPct = totalCostBdt > 0 ? Math.round((totalLivingBdt / totalCostBdt) * 100) : 0;
    const travelPct = Math.max(0, 100 - tuitionPct - livingPct);
    const shortfall = Math.max(0, totalCostBdt - existingSavings);

    return {
      totalTuitionBdt,
      totalLivingBdt,
      totalTravelBdt,
      totalCostBdt,
      visaYearOneBdt,
      tuitionPct,
      livingPct,
      travelPct,
      shortfall,
      yearlyRows,
    };
  }, [durationYrs, yearsUntilStart, inflationPct, depreciationPct, fxBdt, tuitionFx, livingFx, travelFx, scholarshipPct, existingSavings]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start">
      <div className="space-y-6">
        <SectionCard number="1" title="Where & What" subtitle="Choose destination country, degree level, and program length.">
          <div className="flex flex-wrap gap-2">
            {COUNTRIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => selectCountry(c)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  countryId === c.id
                    ? 'border-brand-700 bg-brand-700 text-white shadow-xs'
                    : 'border-light-300 bg-light-75 text-dark-900 hover:bg-white'
                }`}
              >
                {c.flag} · {c.name}
              </button>
            ))}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-dark-900">Degree Program</span>
              <div className="inline-flex w-full rounded-xl border border-light-300 bg-light-100 p-1">
                {[
                  { id: 'bachelors', label: "Bachelor's (4Y)" },
                  { id: 'masters', label: "Master's (2Y)" },
                ].map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => selectDegree(d.id)}
                    className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                      degree === d.id ? 'bg-white text-dark-900 shadow-xs' : 'text-light-900'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center">
              <div className="w-full">
                <RangeRow
                  label="Study Duration"
                  value={durationYrs}
                  displayValue={`${durationYrs} Yrs`}
                  min={1}
                  max={5}
                  onChange={setDurationYrs}
                />
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard number="2" title={`Annual Costs (in ${country.currency})`} subtitle="Adjust tuition, accommodation, and insurance for your target city.">
          <div className="grid gap-4 sm:grid-cols-3">
            <MoneyField label="Annual Tuition" prefix={country.currency} value={tuitionFx} onChange={setTuitionFx} step={1000} />
            <MoneyField label="Living & Rent" prefix={country.currency} value={livingFx} onChange={setLivingFx} step={500} />
            <MoneyField label="Travel & Insurance" prefix={country.currency} value={travelFx} onChange={setTravelFx} step={250} />
          </div>
        </SectionCard>

        <SectionCard number="3" title="Money, Exchange Rate & Timeline" subtitle="Factor in foreign tuition inflation and historical BDT depreciation.">
          <div className="grid gap-4 sm:grid-cols-2">
            <MoneyField label="Current FX Rate (1 Unit → ৳)" prefix="৳" value={fxBdt} onChange={setFxBdt} step={1} />
            <RangeRow
              label="Years Until Departure"
              value={yearsUntilStart}
              displayValue={`${yearsUntilStart} Yrs`}
              min={0}
              max={10}
              onChange={setYearsUntilStart}
            />
            <RangeRow
              label="Annual Fee Inflation"
              value={inflationPct}
              displayValue={`${inflationPct}%`}
              min={0}
              max={10}
              step={0.5}
              onChange={setInflationPct}
            />
            <RangeRow
              label="Annual BDT Depreciation"
              value={depreciationPct}
              displayValue={`${depreciationPct}%`}
              min={0}
              max={10}
              step={0.5}
              onChange={setDepreciationPct}
            />
          </div>
        </SectionCard>

        <SectionCard number="4" title="Scholarships & Existing Savings" subtitle="Net remaining cost after tuition waiver and family savings.">
          <div className="grid gap-4 sm:grid-cols-2">
            <RangeRow
              label="Scholarship / Tuition Waiver"
              value={scholarshipPct}
              displayValue={`${scholarshipPct}%`}
              min={0}
              max={100}
              step={5}
              onChange={setScholarshipPct}
            />
            <MoneyField label="Current Family Savings" value={existingSavings} onChange={setExistingSavings} step={100000} />
          </div>
        </SectionCard>

        {/* Where it goes Donut + Yearly Stacked Bars */}
        <div className="grid gap-6 md:grid-cols-2">
          <SectionCard title="Where it goes" subtitle="Breakdown of projected BDT cost.">
            <div className="flex items-center gap-5">
              <div
                className="grid size-24 shrink-0 place-items-center rounded-full"
                style={{
                  background: `conic-gradient(#155360 0% ${calc.tuitionPct}%, #2eb4cf ${calc.tuitionPct}% ${calc.tuitionPct + calc.livingPct}%, #76d9ed ${calc.tuitionPct + calc.livingPct}% 100%)`,
                }}
              >
                <div className="grid size-14 place-items-center rounded-full bg-white text-[11px] font-bold text-dark-900">
                  100%
                </div>
              </div>
              <ul className="flex-1 space-y-2 text-xs">
                <li className="flex justify-between">
                  <span className="flex items-center gap-1.5 font-medium"><span className="size-2.5 rounded-full bg-[#155360]" />Tuition ({calc.tuitionPct}%)</span>
                  <strong className="tabular">{formatMoney(calc.totalTuitionBdt, { compact: true })}</strong>
                </li>
                <li className="flex justify-between">
                  <span className="flex items-center gap-1.5 font-medium"><span className="size-2.5 rounded-full bg-[#2eb4cf]" />Living ({calc.livingPct}%)</span>
                  <strong className="tabular">{formatMoney(calc.totalLivingBdt, { compact: true })}</strong>
                </li>
                <li className="flex justify-between">
                  <span className="flex items-center gap-1.5 font-medium"><span className="size-2.5 rounded-full bg-[#76d9ed]" />Travel ({calc.travelPct}%)</span>
                  <strong className="tabular">{formatMoney(calc.totalTravelBdt, { compact: true })}</strong>
                </li>
              </ul>
            </div>
          </SectionCard>

          <SectionCard title="Cost by Study Year">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={calc.yearlyRows}>
                <CartesianGrid stroke="#ececec" strokeDasharray="3 4" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11 }} tickLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} formatter={(v) => formatMoney(v)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Tuition" stackId="a" fill="#155360" />
                <Bar dataKey="Living" stackId="a" fill="#2eb4cf" />
                <Bar dataKey="Travel" stackId="a" fill="#76d9ed" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </SectionCard>
        </div>

        <SaveViaFundCard
          title="Save for Study Abroad via Mutual Fund SIP"
          targetGap={calc.shortfall}
          years={Math.max(1, yearsUntilStart)}
          funds={funds}
        />
      </div>

      {/* Right Sticky Summary */}
      <div className="space-y-4 lg:sticky lg:top-28">
        <div className="rounded-3xl bg-brand-500 p-6 text-white shadow-plate sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-100">
            What It Could Cost ({country.name})
          </p>
          <p className="tabular mt-2 text-4xl font-bold text-white">{formatMoney(calc.totalCostBdt)}</p>
          <p className="mt-1 text-xs text-white/90">
            Covers all {durationYrs} study years starting in {yearsUntilStart} year{yearsUntilStart === 1 ? '' : 's'}
          </p>

          <div className="mt-5 rounded-2xl bg-white/15 p-4 text-xs backdrop-blur-sm">
            <p className="font-semibold text-white/90">Money to Show for Visa (Year 1 Proof of Funds)</p>
            <p className="tabular mt-1 text-2xl font-bold text-white">{formatMoney(calc.visaYearOneBdt)}</p>
          </div>

          <div className="mt-4 space-y-2 border-t border-white/25 pt-4 text-xs sm:text-sm">
            <div className="flex justify-between">
              <span className="text-white/85">Current Family Savings</span>
              <span className="tabular font-bold">-{formatMoney(existingSavings)}</span>
            </div>
            <div className="flex justify-between text-yellow-200">
              <span>Remaining Goal to Build</span>
              <span className="tabular font-bold">{formatMoney(calc.shortfall)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HomeAffordabilityCalcView({ funds = [] }) {
  const [monthlyIncome, setMonthlyIncome] = useState(180000);
  const [maxEmiPct, setMaxEmiPct] = useState(35);
  const [existingEmis, setExistingEmis] = useState(10000);

  const [propertyPrice, setPropertyPrice] = useState(12000000); // 1.2 Crore
  const [regFeePct, setRegFeePct] = useState(8.5);
  const [downPaymentPct, setDownPaymentPct] = useState(25);

  const [loanTenure, setLoanTenure] = useState(20);
  const [loanRate, setLoanRate] = useState(11.5);

  const calc = useMemo(() => {
    const downPayment = Math.round(propertyPrice * (downPaymentPct / 100));
    const registrationFees = Math.round(propertyPrice * (regFeePct / 100));
    const upfrontCashNeeded = downPayment + registrationFees;
    const loanPrincipal = Math.max(0, propertyPrice - downPayment);
    const monthlyEmi = Math.round(calcEmi(loanPrincipal, loanRate, loanTenure));
    const totalLoanRepayment = monthlyEmi * loanTenure * 12;
    const totalInterest = Math.max(0, totalLoanRepayment - loanPrincipal);
    const totalOwnershipCost = upfrontCashNeeded + totalLoanRepayment;

    const totalMonthlyDebt = monthlyEmi + existingEmis;
    const incomeRatio = monthlyIncome > 0 ? Math.round((totalMonthlyDebt / monthlyIncome) * 100) : 100;
    const comfortableLimit = Math.round(monthlyIncome * (maxEmiPct / 100));

    let stars = 5;
    let verdict = 'Comfortably Affordable';
    if (incomeRatio > maxEmiPct + 15) {
      stars = 1;
      verdict = 'Over Stretched — Increase Down Payment';
    } else if (incomeRatio > maxEmiPct + 5) {
      stars = 2;
      verdict = 'Tight Budget — Consider Longer Tenure';
    } else if (incomeRatio > maxEmiPct) {
      stars = 3;
      verdict = 'Slightly Above Target Ratio';
    } else if (incomeRatio > maxEmiPct - 8) {
      stars = 4;
      verdict = 'Well Within Affordability';
    }

    const dpPct = Math.round((downPayment / totalOwnershipCost) * 100);
    const regPctShare = Math.round((registrationFees / totalOwnershipCost) * 100);
    const prinPct = Math.round((loanPrincipal / totalOwnershipCost) * 100);
    const intPct = Math.max(0, 100 - dpPct - regPctShare - prinPct);

    return {
      downPayment,
      registrationFees,
      upfrontCashNeeded,
      loanPrincipal,
      monthlyEmi,
      totalInterest,
      totalOwnershipCost,
      totalMonthlyDebt,
      incomeRatio,
      comfortableLimit,
      stars,
      verdict,
      dpPct,
      regPctShare,
      prinPct,
      intPct,
    };
  }, [monthlyIncome, maxEmiPct, existingEmis, propertyPrice, regFeePct, downPaymentPct, loanTenure, loanRate]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start">
      <div className="space-y-6">
        <SectionCard number="1" title="Your Monthly Income & Debt Limit" subtitle="Banks in Bangladesh typically cap total EMIs at 35%–45% of net monthly income.">
          <div className="grid gap-4 sm:grid-cols-2">
            <MoneyField label="Monthly Household Income" value={monthlyIncome} onChange={setMonthlyIncome} step={10000} />
            <MoneyField label="Existing Monthly Loan EMIs" value={existingEmis} onChange={setExistingEmis} step={5000} />
          </div>
          <div className="mt-5">
            <RangeRow
              label="Comfortable Debt-to-Income Limit"
              value={maxEmiPct}
              displayValue={`${maxEmiPct}% (${formatMoney(calc.comfortableLimit)}/mo)`}
              min={20}
              max={55}
              onChange={setMaxEmiPct}
              minLabel="20% Safe"
              maxLabel="55% Aggressive"
            />
          </div>
        </SectionCard>

        <SectionCard number="2" title="The Home & Upfront Costs" subtitle="Includes Bangladesh property registration, stamp duty, and down payment.">
          <div className="grid gap-4 sm:grid-cols-2">
            <MoneyField label="Property Price" value={propertyPrice} onChange={setPropertyPrice} step={500000} />
            <MoneyField label="Registration & Legal Duty %" prefix="" suffix="%" value={regFeePct} onChange={setRegFeePct} step={0.5} />
          </div>
          <div className="mt-5">
            <RangeRow
              label="Down Payment Percentage"
              value={downPaymentPct}
              displayValue={`${downPaymentPct}% (${formatMoney(calc.downPayment)})`}
              min={15}
              max={60}
              step={5}
              onChange={setDownPaymentPct}
              minLabel="15%"
              maxLabel="60%"
            />
          </div>
        </SectionCard>

        <SectionCard number="3" title="Home Loan Financing Terms">
          <div className="grid gap-5 sm:grid-cols-2">
            <RangeRow
              label="Loan Tenure"
              value={loanTenure}
              displayValue={`${loanTenure} Years`}
              min={5}
              max={25}
              onChange={setLoanTenure}
            />
            <RangeRow
              label="Home Loan Interest Rate"
              value={loanRate}
              displayValue={`${loanRate}% p.a.`}
              min={8}
              max={16}
              step={0.5}
              onChange={setLoanRate}
            />
          </div>
        </SectionCard>

        {/* Cost Distribution & How It Adds Up Waterfall */}
        <div className="grid gap-6 md:grid-cols-2">
          <SectionCard title="Cost Distribution" subtitle="Lifetime split across upfront cash, principal & bank interest.">
            <div className="flex items-center gap-5">
              <div
                className="grid size-24 shrink-0 place-items-center rounded-full"
                style={{
                  background: `conic-gradient(#155360 0% ${calc.dpPct}%, #2eb4cf ${calc.dpPct}% ${calc.dpPct + calc.regPctShare}%, #33c6e4 ${calc.dpPct + calc.regPctShare}% ${calc.dpPct + calc.regPctShare + calc.prinPct}%, #fcc900 ${calc.dpPct + calc.regPctShare + calc.prinPct}% 100%)`,
                }}
              >
                <div className="grid size-14 place-items-center rounded-full bg-white text-[11px] font-bold text-dark-900">Total</div>
              </div>
              <ul className="flex-1 space-y-2 text-xs">
                <li className="flex justify-between">
                  <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#155360]" />Down Payment</span>
                  <strong className="tabular">{formatMoney(calc.downPayment, { compact: true })}</strong>
                </li>
                <li className="flex justify-between">
                  <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#2eb4cf]" />Reg. & Duty</span>
                  <strong className="tabular">{formatMoney(calc.registrationFees, { compact: true })}</strong>
                </li>
                <li className="flex justify-between">
                  <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#33c6e4]" />Loan Principal</span>
                  <strong className="tabular">{formatMoney(calc.loanPrincipal, { compact: true })}</strong>
                </li>
                <li className="flex justify-between">
                  <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#fcc900]" />Bank Interest</span>
                  <strong className="tabular">{formatMoney(calc.totalInterest, { compact: true })}</strong>
                </li>
              </ul>
            </div>
          </SectionCard>

          <SectionCard title="How It Adds Up" subtitle="Cash needed today vs total ownership cost.">
            <dl className="divide-y divide-light-200 text-xs sm:text-sm">
              <div className="flex justify-between py-2">
                <dt className="text-light-900">Upfront Cash (Down + Reg.)</dt>
                <dd className="tabular font-bold text-dark-900">{formatMoney(calc.upfrontCashNeeded)}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-light-900">Bank Home Loan</dt>
                <dd className="tabular font-semibold text-dark-900">{formatMoney(calc.loanPrincipal)}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-light-900">Total Bank Interest</dt>
                <dd className="tabular font-semibold text-amber-700">{formatMoney(calc.totalInterest)}</dd>
              </div>
              <div className="flex justify-between pt-2.5 font-bold text-dark-900">
                <dt>Total Ownership Outflow</dt>
                <dd className="tabular text-brand-900">{formatMoney(calc.totalOwnershipCost)}</dd>
              </div>
            </dl>
          </SectionCard>
        </div>

        <SaveViaFundCard
          title="Build Your Home Down Payment via Mutual Fund SIP"
          targetGap={calc.upfrontCashNeeded}
          years={4}
          funds={funds}
        />
      </div>

      {/* Sticky Cyan Verdict Summary */}
      <div className="space-y-4 lg:sticky lg:top-28">
        <div className="rounded-3xl bg-brand-500 p-6 text-white shadow-plate sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
              <ShieldCheck className="size-3.5" />
              Can You Afford It?
            </span>
            <div className="flex items-center gap-0.5" aria-label={`${calc.stars} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className={`size-4 ${s <= calc.stars ? 'fill-yellow-300 text-yellow-300' : 'text-white/35'}`} />
              ))}
            </div>
          </div>

          <p className="mt-4 text-lg font-bold text-white">{calc.verdict}</p>
          <p className="tabular mt-2 text-4xl font-bold text-white">
            {formatMoney(calc.monthlyEmi)}
            <span className="text-sm font-normal text-white/90"> /month EMI</span>
          </p>

          {/* Segmented Loan Limit Meter */}
          <div className="mt-5 rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
            <div className="mb-1.5 flex justify-between text-xs">
              <span>Income Used by EMIs</span>
              <span className="tabular font-bold">
                {calc.incomeRatio}% of {maxEmiPct}% cap
              </span>
            </div>
            <div className="grid grid-cols-10 gap-1">
              {Array.from({ length: 10 }).map((_, idx) => {
                const threshold = (idx + 1) * 6;
                const filled = calc.incomeRatio >= threshold;
                return (
                  <div
                    key={idx}
                    className={`h-2.5 rounded-full ${
                      filled ? (calc.incomeRatio > maxEmiPct ? 'bg-yellow-300' : 'bg-white') : 'bg-white/25'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="mt-4 space-y-2 border-t border-white/25 pt-4 text-xs sm:text-sm">
            <div className="flex justify-between">
              <span className="text-white/85">Upfront Down Payment + Reg.</span>
              <span className="tabular font-bold">{formatMoney(calc.upfrontCashNeeded)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/85">Required Bank Loan</span>
              <span className="tabular font-bold">{formatMoney(calc.loanPrincipal)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
