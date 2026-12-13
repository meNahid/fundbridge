import { useCallback, useMemo } from 'react';
import { useLocation, useParams, useSearchParams } from 'react-router-dom';
import { fundService } from '../../services/fundService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { SkyBandHeader } from '../../components/common/SkyBandHeader.jsx';
import { CalculatorSwitcher } from '../calculators/calcPrimitives.jsx';
import MutualFundCalc from '../calculators/MutualFundCalc.jsx';
import { TaxCalculatorView, InvestmentCompareView } from '../calculators/TaxAndCompareCalcs.jsx';
import { StudyAbroadCalcView, HomeAffordabilityCalcView } from '../calculators/GoalLifestyleCalcs.jsx';

const META = {
  'mutual-fund-calculator': {
    badge: 'Compounding & Wealth Projection',
    title: 'Mutual Fund Calculator',
    description:
      'Project how much a One-Time lump sum or Monthly SIP can grow over time using stored FundBridge mutual funds or your custom return rate.',
  },
  tax: {
    badge: 'Finance Act 2026 · AY 2026-27',
    title: 'Bangladesh Income Tax Calculator',
    description:
      'Calculate your exact slab-by-slab Bangladesh income tax liability, monthly TDS, and how much you save through Mutual Fund investment tax rebates.',
  },
  investment: {
    badge: 'After-Tax Return Comparison',
    title: 'Investment Comparison Calculator',
    description:
      'Compare Mutual Funds side-by-side against Sanchayapatra, Bank DPS, and Bank FDR after Bangladesh source tax (AIT).',
  },
  'study-abroad-cost': {
    badge: 'Foreign Education Planner',
    title: 'Study Abroad Cost Calculator',
    description:
      'Estimate total future foreign university tuition, living expenses, BDT currency depreciation, and visa proof-of-funds required.',
  },
  'home-affordability': {
    badge: 'Property & Mortgage Readiness',
    title: 'Home Affordability Calculator',
    description:
      'Check if your monthly household income supports a Bangladesh home loan EMI alongside property registration and down payment goals.',
  },
};

const LEGACY_TAB_MAP = {
  sip: 'mutual-fund-calculator',
  tax: 'tax',
  compare: 'investment',
  goal: 'home-affordability',
};

export default function Calculators({ preset }) {
  const { pathname } = useLocation();
  const { type } = useParams();
  const [searchParams] = useSearchParams();

  const activeKey = useMemo(() => {
    if (preset && META[preset]) return preset;
    if (type && META[type]) return type;
    const segment = pathname.split('/').filter(Boolean).pop();
    if (segment && META[segment]) return segment;
    const legacy = searchParams.get('tab');
    if (legacy && LEGACY_TAB_MAP[legacy]) return LEGACY_TAB_MAP[legacy];
    return 'mutual-fund-calculator';
  }, [preset, type, pathname, searchParams]);

  const loadFunds = useCallback(() => fundService.list({ limit: 30, sort: 'aum' }), []);
  const fundsRes = useFetch(loadFunds);
  const funds = fundsRes.data?.items || [];

  const meta = META[activeKey] || META['mutual-fund-calculator'];

  return (
    <div className="bg-light-50 pb-16">
      <SkyBandHeader
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Calculators', to: '/calculators/mutual-fund-calculator' },
          { label: meta.title },
        ]}
        badge={meta.badge}
        title={meta.title}
        description={meta.description}
      >
        <CalculatorSwitcher activeKey={activeKey} />
      </SkyBandHeader>

      <section className="fb-container mt-8">
        {activeKey === 'mutual-fund-calculator' && <MutualFundCalc funds={funds} />}
        {activeKey === 'tax' && <TaxCalculatorView funds={funds} />}
        {activeKey === 'investment' && <InvestmentCompareView funds={funds} />}
        {activeKey === 'study-abroad-cost' && <StudyAbroadCalcView funds={funds} />}
        {activeKey === 'home-affordability' && <HomeAffordabilityCalcView funds={funds} />}
      </section>
    </div>
  );
}
