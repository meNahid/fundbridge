import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  Landmark,
  FileBadge2,
  Wallet,
  Calculator,
  Compass,
} from 'lucide-react';
import { useFetch } from '../../hooks/useFetch.js';
import { publicService } from '../../services/publicService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import FundCard from '../../components/funds/FundCard.jsx';
import CampaignCard from '../../components/campaigns/CampaignCard.jsx';
import { formatDate, formatMoney } from '../../utils/format.js';

function AnimatedCounter({ value, prefix = '', suffix = '', colorClass = 'text-brand-500' }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const target = Number(value) || 0;
    if (target <= 0) {
      setDisplay(0);
      return;
    }
    const duration = 900;
    const start = performance.now();
    let raf = 0;
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(target * eased);
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  const formatted = Number.isInteger(Number(value))
    ? Math.round(display).toLocaleString('en-US')
    : display.toFixed(1);

  return (
    <span className={`tabular font-hero text-4xl font-semibold sm:text-5xl ${colorClass}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

function HeroFundStack({ funds = [] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const items = funds.slice(0, 4);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % items.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [items.length]);

  if (!items.length) return null;

  return (
    <ul aria-label="Featured funds" className="relative h-36 w-full sm:h-40">
      {items.map((fund, i) => {
        const offset = (i - activeIdx + items.length) % items.length;
        const visible = offset < 3;
        const translateY = offset * 62;
        const scale = 1 - offset * 0.085;
        const zIndex = 30 - offset * 10;
        const opacity = visible ? 1 - offset * 0.06 : 0;
        const ret1Y = fund.return1Y;
        const retTotal = fund.returnTotal;

        return (
          <li
            key={fund.id}
            className="absolute inset-x-0 top-0 origin-top transition-all duration-700 ease-in-out will-change-transform"
            style={{
              transform: `translateY(${translateY}%) scale(${scale})`,
              zIndex,
              opacity,
              pointerEvents: offset === 0 ? 'auto' : 'none',
            }}
          >
            <Link
              to={`/funds/${fund.id}`}
              className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-[0_10px_28px_rgba(51,198,228,0.22)] ring-1 ring-dark-900/5 transition-shadow hover:shadow-[0_14px_34px_rgba(51,198,228,0.38)]"
            >
              <div
                className="grid size-9 shrink-0 place-items-center rounded-xl text-[10px] font-bold text-white shadow-sm"
                style={{ backgroundColor: fund.amc?.accentColor || '#248da2' }}
              >
                {(fund.amc?.shortCode || fund.code.split('-')[0]).slice(0, 4)}
              </div>

              <div className="flex min-w-0 grow flex-col items-start gap-1">
                <p className="w-full truncate text-xs font-semibold text-dark-900 sm:text-sm">{fund.name}</p>
                <p className="flex items-center gap-1.5 text-[11px] text-light-900">
                  <span className="capitalize">{fund.riskLevel.toLowerCase().replace('_', ' ')}</span>
                  <span aria-hidden="true">•</span>
                  <span>{fund.category}</span>
                </p>
                <span className="rounded-full border border-brand-500 px-2.5 py-0.5 text-[10px] font-medium text-dark-900">
                  Invest through FundBridge
                </span>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1">
                <dl className="flex gap-2.5">
                  {retTotal !== null && (
                    <div className="flex flex-col-reverse items-center">
                      <dt className="text-[10px] text-light-900">Total</dt>
                      <dd className={`tabular text-xs font-semibold ${retTotal >= 0 ? 'text-positive' : 'text-negative'}`}>
                        {retTotal >= 0 ? `+${retTotal}%` : `${retTotal}%`}
                      </dd>
                    </div>
                  )}
                  <div className="flex flex-col-reverse items-center">
                    <dt className="text-[10px] text-light-900">1Y</dt>
                    <dd className={`tabular text-xs font-semibold ${(ret1Y ?? 0) >= 0 ? 'text-positive' : 'text-negative'}`}>
                      {ret1Y !== null && ret1Y !== undefined ? (ret1Y >= 0 ? `+${ret1Y}%` : `${ret1Y}%`) : '—'}
                    </dd>
                  </div>
                </dl>
                <p className="text-[9px] text-light-900">
                  As of {fund.latestNav?.navDate ? formatDate(fund.latestNav.navDate) : 'Today'}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function IPhoneFrame({ children, className = '' }) {
  return (
    <div className={`relative mx-auto w-full max-w-[265px] rounded-[2.6rem] border-[7px] border-dark-900 bg-dark-900 p-1.5 shadow-[0_24px_50px_-14px_rgba(15,15,15,0.28)] ${className}`}>
      <div className="mx-auto mb-1.5 h-4 w-24 rounded-full bg-dark-900" aria-hidden="true">
        <div className="mx-auto mt-1 h-1.5 w-10 rounded-full bg-dark-700" />
      </div>
      <div className="overflow-hidden rounded-[2rem] bg-light-50">{children}</div>
    </div>
  );
}

const TOOL_TABS = [
  { id: 'bo-opening', label: 'BO Opening' },
  { id: 'calculator', label: 'Calculator' },
  { id: 'comparison', label: 'Comparison' },
  { id: 'fund-details', label: 'Fund Details' },
];

export default function Home() {
  const { isAuthenticated } = useAuth();
  const loadOverview = useCallback(() => publicService.overview(), []);
  const overview = useFetch(loadOverview);
  const [activeTool, setActiveTool] = useState('bo-opening');

  const data = overview.data;
  const stats = data?.stats || { totalUsers: 5, totalFunds: 12, totalOpenCampaigns: 4, totalAmcs: 6, totalInvestmentProcessedBdt: 2020000 };
  const featuredFunds = data?.featuredFunds || [];
  const amcs = data?.amcs || [];
  const openCampaigns = data?.openCampaigns || [];

  const volumeCrore = stats.totalInvestmentProcessedBdt / 10000000;
  const compareA = featuredFunds[1] || featuredFunds[0];
  const compareB = featuredFunds[3] || featuredFunds[2] || featuredFunds[1];
  const detailFund = featuredFunds[2] || featuredFunds[0];

  const onboardingHref = isAuthenticated ? '/profile' : '/register';

  return (
    <div className="overflow-x-hidden bg-light-50">
      {/* 1. HERO SECTION */}
      <section className="relative isolate flex min-h-[92svh] flex-col overflow-hidden bg-light-50">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <img
            src="/images/hero-sky.jpg"
            alt=""
            className="size-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-light-50/15 via-light-50/60 via-60% to-light-50" />
        </div>

        <div className="mx-auto flex w-full max-w-7xl grow flex-col px-6 pt-32 pb-12 sm:px-10 sm:pt-36 lg:pb-0">
          <div className="grid grow content-center items-center gap-10 lg:grid-cols-[1.45fr_minmax(0,1fr)] lg:content-stretch lg:items-end">
            <div className="relative z-10 flex flex-col items-start gap-7 lg:self-center lg:pb-14">
              <h1 className="type-hero text-balance">
                Bangladesh&apos;s{' '}
                <span className="text-brand-600">first</span>{' '}
                <span className="bg-gradient-to-r from-brand-500 via-sky-500 to-teal bg-clip-text text-transparent">
                  AI powered
                </span>{' '}
                marketplace for{' '}
                <span className="relative inline-block text-brand-800">
                  mutual funds
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-1 h-1.5 rounded-full bg-secondary-500"
                  />
                </span>
              </h1>

              <p className="max-w-lg text-lg text-pretty text-light-900 sm:text-xl">
                Zero platform risk —{' '}
                <span className="font-semibold text-brand-800">live NAV analytics</span>,{' '}
                <span className="font-semibold text-dark-900">vetted crowdfunding</span>, and instant{' '}
                <span className="font-semibold text-brand-600">AI insights</span>.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/funds"
                  className="inline-flex h-12 items-center justify-center rounded-lg bg-brand-500 px-6 text-base font-medium text-white shadow-sm transition-colors hover:bg-brand-300 active:bg-brand-700 sm:h-14 sm:px-8 sm:text-lg"
                >
                  Browse mutual funds
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex h-12 items-center justify-center rounded-lg bg-secondary-500 px-6 text-base font-medium text-dark-900 shadow-sm transition-colors hover:bg-secondary-300 active:bg-secondary-700 sm:h-14 sm:px-8 sm:text-lg"
                >
                  How it works
                </a>
              </div>
            </div>

            <div className="relative isolate mx-auto w-full max-w-md justify-self-end lg:mx-0 lg:max-w-none">
              <div className="frosted animate-float absolute left-[-2%] top-[44%] z-0 hidden rounded-2xl border border-white/90 px-4 py-2.5 shadow-[0_12px_30px_rgba(36,141,162,0.16)] sm:flex sm:items-center sm:gap-5 lg:left-[-14%] lg:top-[42%]">
                <div>
                  <p className="tabular font-hero text-sm font-bold text-brand-700">৳ 388,505</p>
                  <p className="text-[10px] text-light-900">Current Value</p>
                </div>
                <span className="h-6 w-px bg-light-300" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-dark-900">SIP</p>
                  <p className="text-[10px] text-light-900">Type</p>
                </div>
                <span className="h-6 w-px bg-light-300" aria-hidden="true" />
                <div>
                  <p className="tabular font-hero text-sm font-bold text-brand-600">
                    {featuredFunds[0]?.return1Y != null ? `${featuredFunds[0].return1Y}%` : '14.5%'}
                  </p>
                  <p className="text-[10px] text-light-900">1Y Return</p>
                </div>
              </div>

              <img
                src="/images/hero-investor.png"
                alt="A FundBridge investor reviewing mutual funds on her smartphone"
                className="relative z-10 mx-auto block h-auto w-[86%] max-w-[430px] object-contain drop-shadow-[0_18px_32px_rgba(15,15,15,0.12)] lg:ml-auto lg:mr-0 lg:w-[92%]"
              />

              <div className="relative z-20 mx-auto -mt-20 w-[92%] sm:absolute sm:bottom-[10%] sm:right-[-4%] sm:mt-0 sm:w-[74%] lg:right-[-8%] lg:top-[56%] lg:bottom-auto lg:w-[78%]">
                <HeroFundStack funds={featuredFunds} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BACKED BY BANGLADESH'S BEST */}
      <section className="mx-auto w-full max-w-6xl px-6 py-14 sm:px-10">
        <div className="flex flex-col items-center gap-2.5 text-center">
          <h2 className="font-hero text-3xl font-medium text-dark-900 sm:text-4xl">
            Backed by{' '}
            <span className="bg-gradient-to-r from-brand-500 via-brand-600 to-teal bg-clip-text text-transparent font-semibold">
              Bangladesh&apos;s best
            </span>
          </h2>
          <p className="max-w-2xl text-base text-light-900 sm:text-lg">
            Your investments are managed by regulated asset managers and held with BSEC-approved custodian banks.
          </p>
        </div>

        <ul className="mt-10 flex flex-wrap items-center justify-center gap-5 sm:gap-7">
          {amcs.map((amc) => (
            <li key={amc.id}>
              <Link
                to={`/amc/${amc.id}`}
                className="group flex items-center gap-3 rounded-2xl border border-light-200 bg-white px-4 py-2.5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-md"
              >
                <span
                  className="grid size-9 place-items-center rounded-xl text-[11px] font-bold text-white"
                  style={{ backgroundColor: amc.accentColor || '#248da2' }}
                >
                  {(amc.shortCode || amc.name).slice(0, 4)}
                </span>
                <div className="text-left">
                  <p className="text-sm font-semibold text-dark-900 group-hover:text-brand-700">{amc.name}</p>
                  <p className="text-[11px] text-light-900">{amc.fundCount} active funds</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. POPULAR MUTUAL FUNDS (White/Light Section + Grid + Centered Explore All ->) */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
          <h2 className="font-hero text-3xl font-bold tracking-tight text-dark-900 sm:text-4xl">
            Popular <span className="text-brand-600">Mutual Funds</span>
          </h2>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredFunds.slice(0, 3).map((fund) => (
              <FundCard key={fund.id} fund={fund} />
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/funds"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 transition-colors hover:text-brand-900 hover:underline"
            >
              Explore All <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. BLACK SPLIT EDITORIAL BAND (Exact screenshot layout: Solid Black + 2 Editorial Columns) */}
      <section className="bg-black py-20 text-white sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
          <div className="grid gap-14 lg:grid-cols-2 lg:gap-16">
            {/* Left Editorial Block */}
            <div className="flex flex-col items-start gap-5">
              <div className="grid size-12 place-items-center rounded-2xl bg-brand-500/15 text-brand-400 ring-1 ring-brand-400/30">
                <Compass className="size-6" />
              </div>
              <h2 className="font-hero text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
                Invest with{' '}
                <span className="text-brand-400">purpose</span>{' '}
                and clarity.
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-dark-100">
                Building lasting wealth starts with clear data and zero hidden fees. Compare regulated mutual funds, inspect daily NAV histories, and manage risk with full transparency.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-5">
                <Link
                  to="/funds"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-brand-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-400"
                >
                  Browse Mutual Funds
                </Link>
                <Link
                  to="/funds/compare"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white transition-colors hover:text-brand-300"
                >
                  Compare funds <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>

            {/* Right Editorial Block */}
            <div className="flex flex-col items-start gap-5">
              <div className="grid size-12 place-items-center rounded-2xl bg-white text-dark-900 shadow-sm">
                <TrendingUp className="size-6 text-brand-700" />
              </div>
              <h2 className="font-hero text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
                Back vetted{' '}
                <span className="text-secondary-400">Bangladeshi</span>{' '}
                impact campaigns.
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-dark-100">
                Welcome to FundBridge Crowdfunding — where verified local organizers share renewable energy, agriculture, and SME ventures with transparent milestones and progress tracking.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-5">
                <Link
                  to="/crowdfunding"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-secondary-500 px-5 text-sm font-semibold text-dark-900 transition-colors hover:bg-secondary-300"
                >
                  Explore Campaigns
                </Link>
                <Link
                  to="/assistant"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white transition-colors hover:text-secondary-300"
                >
                  Ask Finance Buddy <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. LATEST CROWDFUNDING CAMPAIGNS (White/Light Section + Grid + Centered Explore All ->) */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
          <h2 className="font-hero text-3xl font-bold tracking-tight text-dark-900 sm:text-4xl">
            Latest <span className="text-brand-600">Campaigns</span>
          </h2>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {openCampaigns.slice(0, 3).map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} />
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/crowdfunding"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 transition-colors hover:text-brand-900 hover:underline"
            >
              Explore All <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. THREE WAYS FUNDBRIDGE WORKS FOR YOUR MONEY */}
      <section className="bg-light-50 py-16 sm:py-24">
        <div className="mx-auto w-full max-w-5xl px-6 sm:px-10">
          <div className="flex flex-col items-center gap-3 text-center">
            <h2 className="type-section">
              Three ways{' '}
              <span className="bg-gradient-to-r from-brand-500 to-brand-800 bg-clip-text text-transparent">
                FundBridge
              </span>{' '}
              works for{' '}
              <span className="text-brand-700 underline decoration-secondary-500 decoration-4 underline-offset-4">
                your money
              </span>
            </h2>
          </div>

          <div className="mt-16 flex flex-col gap-20 lg:gap-24">
            {/* 01 Invest */}
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div className="flex flex-col items-start gap-6">
                <div className="flex flex-col items-start gap-3">
                  <p className="text-sm font-bold uppercase tracking-widest text-brand-600">01 Invest</p>
                  <h3 className="text-3xl font-semibold leading-[1.15] tracking-tight text-balance sm:text-4xl">
                    Set up your{' '}
                    <span className="text-brand-700">monthly investment</span>{' '}
                    in 2 minutes
                  </h3>
                  <p className="max-w-lg text-lg text-pretty text-dark-700">
                    Browse top-rated funds, submit SIP or lump-sum requests, and watch your money grow. No paperwork, no jargon.
                  </p>
                </div>
                <ul className="flex flex-wrap gap-2.5">
                  {['SIP & lump sum', `${stats.totalFunds}+ funds`, 'Zero commission'].map((badge) => (
                    <li key={badge} className="rounded-full bg-light-100 px-4 py-2 text-sm font-medium text-dark-700">
                      {badge}
                    </li>
                  ))}
                </ul>
                <ul className="flex max-w-lg flex-col gap-3.5">
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-800">
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                    <p className="text-base text-dark-700">
                      <strong className="font-semibold text-dark-900">One-time KYC.</strong> Diversify across AMCs without repeating documents.
                    </p>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-800">
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                    <p className="text-base text-dark-700">
                      <strong className="font-semibold text-dark-900">Sell &amp; track in a tap.</strong> Unit allocation and NAV history stay transparent.
                    </p>
                  </li>
                </ul>
              </div>

              <div className="flex justify-center">
                <IPhoneFrame>
                  <div className="space-y-3 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-light-900">Monthly SIP Setup</span>
                      <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-800">Auto-pay</span>
                    </div>
                    <div className="rounded-2xl border border-light-200 bg-white p-3 shadow-sm">
                      <p className="text-xs font-semibold text-dark-900">{featuredFunds[0]?.name || 'EDGE AMC Growth Fund'}</p>
                      <p className="mt-0.5 text-[11px] text-light-900">Latest NAV: ৳ {featuredFunds[0]?.latestNav?.nav?.toFixed(2) || '13.45'}</p>
                      <div className="mt-3 rounded-xl bg-brand-50 p-2.5 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-brand-800">Monthly Contribution</p>
                        <p className="font-hero text-xl font-bold text-dark-900">৳ 5,000</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-semibold">
                      {['৳1,000', '৳5,000', '৳10,000'].map((amt, i) => (
                        <span key={amt} className={`rounded-lg py-1.5 ${i === 1 ? 'bg-brand-500 text-white' : 'bg-light-100 text-dark-700'}`}>
                          {amt}
                        </span>
                      ))}
                    </div>
                    <Link to="/funds" className="block rounded-xl bg-dark-900 py-2.5 text-center text-xs font-semibold text-white transition-colors hover:bg-dark-700">
                      Explore Funds →
                    </Link>
                  </div>
                </IPhoneFrame>
              </div>
            </div>

            {/* 02 Ask */}
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div className="order-2 flex justify-center lg:order-1">
                <IPhoneFrame>
                  <div className="space-y-3 p-4">
                    <div className="flex items-center gap-2 border-b border-light-200 pb-2.5">
                      <span className="grid size-7 place-items-center rounded-full bg-brand-500 text-white">
                        <Sparkles className="size-3.5" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-dark-900">Finance Buddy</p>
                        <p className="text-[10px] text-positive">● Grounded in MySQL</p>
                      </div>
                    </div>
                    <div className="ml-auto max-w-[82%] rounded-2xl rounded-br-sm bg-brand-500 px-3 py-2 text-[11px] text-white">
                      What is the expense ratio of Ekush First Unit Fund?
                    </div>
                    <div className="max-w-[88%] rounded-2xl rounded-bl-sm border border-light-200 bg-white px-3 py-2 text-[11px] leading-relaxed text-dark-900 shadow-sm">
                      Ekush First Unit Fund (EKU-FUF) has an expense ratio of <strong>1.50%</strong> and minimum investment of <strong>৳ 1,000</strong>.
                      <span className="mt-1.5 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-[9px] font-semibold text-brand-800">
                        Source: Fund Record
                      </span>
                    </div>
                    <Link to="/assistant" className="block rounded-xl border border-brand-700 bg-white py-2 text-center text-xs font-semibold text-dark-900 hover:bg-brand-50">
                      Ask Finance Buddy →
                    </Link>
                  </div>
                </IPhoneFrame>
              </div>

              <div className="order-1 flex flex-col items-start gap-6 lg:order-2">
                <div className="flex flex-col items-start gap-3">
                  <p className="text-sm font-bold uppercase tracking-widest text-brand-600">02 Ask</p>
                  <h3 className="text-3xl font-semibold leading-[1.15] tracking-tight text-balance sm:text-4xl">
                    Your money questions,{' '}
                    <span className="text-brand-700">answered instantly</span>
                  </h3>
                  <p className="max-w-lg text-lg text-pretty text-dark-700">
                    Finance Buddy is your pocket-sized AI adviser, reading live fund records and fact sheets to help you build better financial habits.
                  </p>
                </div>
                <ul className="flex flex-wrap gap-2.5">
                  {['24/7 chat', 'English & বাংলা', 'Built for beginners'].map((badge) => (
                    <li key={badge} className="rounded-full bg-light-100 px-4 py-2 text-sm font-medium text-dark-700">
                      {badge}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. OUR NUMBERS SO FAR */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto w-full max-w-5xl px-6 sm:px-10">
          <div className="text-center">
            <h2 className="type-section">
              Our{' '}
              <span className="bg-gradient-to-r from-brand-500 to-teal bg-clip-text text-transparent">
                numbers
              </span>{' '}
              so far
            </h2>
            <p className="mt-2 text-sm text-light-900">Live platform figures queried directly from MySQL</p>
          </div>
          <dl className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-3">
            <div className="flex flex-col items-center gap-1.5 text-center">
              <dd>
                <AnimatedCounter value={stats.totalUsers} suffix="+" colorClass="text-brand-500" />
              </dd>
              <dt className="text-sm text-light-900">Registered platform accounts</dt>
            </div>
            <div className="flex flex-col items-center gap-1.5 text-center">
              <dd>
                <AnimatedCounter
                  value={volumeCrore >= 0.1 ? volumeCrore : stats.totalInvestmentProcessedBdt / 100000}
                  prefix="৳ "
                  suffix={volumeCrore >= 0.1 ? ' Cr+' : ' L+'}
                  colorClass="text-brand-700"
                />
              </dd>
              <dt className="text-sm text-light-900">Investment processed</dt>
            </div>
            <div className="flex flex-col items-center gap-1.5 text-center">
              <dd>
                <AnimatedCounter value={stats.totalFunds + stats.totalOpenCampaigns} suffix="+" colorClass="text-secondary-700" />
              </dd>
              <dt className="text-sm text-light-900">Investment &amp; campaign options</dt>
            </div>
          </dl>
        </div>
      </section>

      {/* WAVY CYAN DIVIDER */}
      <div aria-hidden="true" className="mx-auto w-[92%] overflow-hidden text-brand-200">
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="h-5 w-full sm:h-9 lg:h-14" fill="none">
          <path
            d="M0 45c22.5 0 22.5-30 45-30s22.5 30 45 30 22.5-30 45-30 22.5 30 45 30 22.5-30 45-30 22.5 30 45 30 22.5-30 45-30 22.5 30 45 30 22.5-30 45-30 22.5 30 45 30 22.5-30 45-30 22.5 30 45 30 22.5-30 45-30 22.5 30 45 30 22.5-30 45-30 22.5 30 45 30 22.5-30 45-30 22.5 30 45 30 22.5-30 45-30 22.5 30 45 30 22.5-30 45-30 22.5 30 45 30 22.5-30 45-30 22.5 30 45 30 22.5-30 45-30 22.5 30 45 30 22.5-30 45-30 22.5 30 45 30 22.5-30 45-30 22.5 30 45 30 22.5-30 45-30 22.5 30 45 30"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </div>

      {/* 8. START INVESTING WITH A FEW TAPS */}
      <section className="bg-light-50 py-16 sm:py-20" id="how-it-works">
        <div className="mx-auto w-full max-w-7xl px-6 sm:px-10">
          <div className="flex flex-col items-center gap-3 text-center">
            <h2 className="type-section">
              Start investing{' '}
              <span className="bg-gradient-to-r from-brand-500 to-brand-800 bg-clip-text text-transparent">
                with a few taps
              </span>
            </h2>
            <p className="max-w-2xl text-base text-pretty text-light-900">
              Opening a FundBridge account is fast and easy. Follow these five steps to set up and start growing your funds.
            </p>
          </div>

          <ol className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 scrollbar-none xl:grid xl:grid-cols-5 xl:overflow-visible xl:pb-0">
            {[
              { step: 1, title: 'Verify Identity', text: 'Add your NID and profile details to verify your investor identity.', Icon: UserCheck },
              { step: 2, title: 'Add a nominee', text: 'Nominate someone trusted to protect your investments.', Icon: Users },
              { step: 3, title: 'Connect Bank', text: 'Add your existing bank account to enable seamless transactions.', Icon: Landmark },
              { step: 4, title: 'Open BO Account', text: 'Open or add your Beneficiary Owner (BO) account to invest.', Icon: FileBadge2 },
              { step: 5, title: 'Invest', text: 'Choose the fund you want to invest & track it all from one app.', Icon: Wallet },
            ].map(({ step, title, text, Icon }) => (
              <li key={step} className="min-w-[65%] snap-start sm:min-w-[40%] lg:min-w-[28%] xl:min-w-0">
                <Link
                  to={step === 5 ? '/funds' : onboardingHref}
                  className="group relative flex min-h-64 flex-col gap-3 rounded-4xl border border-light-200 bg-white p-6 shadow-lg shadow-brand-400/15 transition-all hover:-translate-y-1 hover:border-brand-300"
                >
                  <span className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-brand-50 text-lg font-semibold text-brand-900">
                    {step}
                  </span>
                  <div className="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-500 group-hover:text-white">
                    <Icon className="size-7" />
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-dark-900">{title}</h3>
                  <p className="text-xs leading-relaxed text-light-900">{text}</p>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 9. ALL THE TOOLS YOU NEED */}
      <section className="bg-light-50 py-14 sm:py-20">
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
          <div className="mb-10 text-center">
            <h2 className="type-section">
              All the <span className="text-brand-600">tools</span> you need
            </h2>
          </div>

          <div role="tablist" aria-label="FundBridge tools" className="mb-10 flex gap-6 overflow-x-auto border-b border-light-200 scrollbar-none">
            {TOOL_TABS.map((tab) => {
              const active = activeTool === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTool(tab.id)}
                  className={`relative shrink-0 pb-3 text-sm font-medium transition-colors ${
                    active ? 'font-semibold text-dark-900' : 'text-light-900 hover:text-dark-900'
                  }`}
                >
                  {tab.label}
                  {active && <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-brand-600" />}
                </button>
              );
            })}
          </div>

          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div key={activeTool} className="animate-tab-in flex max-w-md flex-col items-start gap-4">
              {activeTool === 'bo-opening' && (
                <>
                  <h3 className="text-3xl font-semibold leading-[1.15] tracking-tight sm:text-4xl">
                    Your <span className="text-brand-700">BO account</span>, opened in minutes
                  </h3>
                  <p className="text-base text-light-900">
                    Skip the broker queues and endless forms. Complete your KYC, nominee, bank link, and BO profile directly inside FundBridge.
                  </p>
                  <Link to={onboardingHref} className="inline-flex items-center gap-2 text-base font-semibold text-brand-800 hover:underline">
                    Complete onboarding <ArrowRight className="size-4" />
                  </Link>
                </>
              )}
              {activeTool === 'calculator' && (
                <>
                  <h3 className="text-3xl font-semibold leading-[1.15] tracking-tight sm:text-4xl">
                    Find out <span className="text-brand-700">exactly how much</span> you&apos;ll make
                  </h3>
                  <p className="text-base text-light-900">
                    Our industry-standard SIP, Tax Rebate, and FDR comparison calculators let you load live fund returns straight from the database.
                  </p>
                  <Link to="/calculators" className="inline-flex items-center gap-2 text-base font-semibold text-brand-800 hover:underline">
                    Try Calculator <ArrowRight className="size-4" />
                  </Link>
                </>
              )}
              {activeTool === 'comparison' && (
                <>
                  <h3 className="text-3xl font-semibold leading-[1.15] tracking-tight sm:text-4xl">
                    <span className="text-brand-700">Compare</span> before you commit
                  </h3>
                  <p className="text-base text-light-900">
                    Put funds head-to-head on 1Y returns, volatility, drawdown, and expense ratio so every Taka you invest is a confident one.
                  </p>
                  <Link to="/funds/compare" className="inline-flex items-center gap-2 text-base font-semibold text-brand-800 hover:underline">
                    Compare funds <ArrowRight className="size-4" />
                  </Link>
                </>
              )}
              {activeTool === 'fund-details' && (
                <>
                  <h3 className="text-3xl font-semibold leading-[1.15] tracking-tight sm:text-4xl">
                    Know <span className="text-brand-700">exactly</span> where your money goes
                  </h3>
                  <p className="text-base text-light-900">
                    Peek under the hood — asset allocation, expense ratio, exit load, NAV history, and verified fact sheets. Total transparency.
                  </p>
                  <Link to="/funds" className="inline-flex items-center gap-2 text-base font-semibold text-brand-800 hover:underline">
                    Browse funds <ArrowRight className="size-4" />
                  </Link>
                </>
              )}
            </div>

            <div key={`${activeTool}-card`} className="animate-card-in flex justify-center">
              {activeTool === 'bo-opening' && (
                <div className="w-full max-w-md rounded-3xl border border-light-200 bg-white p-6 shadow-lg shadow-brand-400/15 sm:p-7">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-lg font-semibold text-dark-900">Open BO account</p>
                    <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">30 mins</span>
                  </div>
                  <ul className="mt-6 flex flex-col gap-4">
                    {['Personal details', 'Bank account linked', 'Nominee added'].map((item) => (
                      <li key={item} className="flex items-center gap-3 text-sm font-medium text-dark-900">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-positive-50 text-positive">
                          <Check className="size-3.5" strokeWidth={3} />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 rounded-2xl bg-brand-600 px-4 py-3 text-center text-white">
                    <p className="font-semibold">BO account active</p>
                    <p className="text-xs text-white/90">You&apos;re ready to invest</p>
                  </div>
                </div>
              )}

              {activeTool === 'calculator' && (
                <div className="w-full max-w-md rounded-3xl border border-light-200 bg-white p-6 shadow-lg shadow-brand-400/15">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-semibold text-dark-900">
                      <Calculator className="size-4 text-brand-700" /> 5-Year SIP Growth
                    </span>
                    <div className="flex items-center gap-4 text-xs text-light-900">
                      <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-brand-300" />Investment</span>
                      <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-brand-600" />Returns</span>
                    </div>
                  </div>
                  <div className="grid h-48 grid-cols-5 items-end gap-4 border-b border-brand-200 px-2 pb-2 pt-4">
                    {[
                      { yr: '2026', inv: 42, ret: 10 },
                      { yr: '2027', inv: 48, ret: 20 },
                      { yr: '2028', inv: 54, ret: 32 },
                      { yr: '2029', inv: 60, ret: 48 },
                      { yr: '2030', inv: 66, ret: 68 },
                    ].map((b, idx) => (
                      <div key={b.yr} className="flex h-full flex-col items-center justify-end gap-1">
                        <div className="flex w-full max-w-[44px] flex-col overflow-hidden rounded-t-lg animate-bar-grow" style={{ animationDelay: `${idx * 70}ms` }}>
                          <div className="bg-brand-600" style={{ height: `${b.ret}px` }} />
                          <div className="bg-brand-300" style={{ height: `${b.inv}px` }} />
                        </div>
                        <span className="text-[11px] font-medium text-light-900">{b.yr}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTool === 'comparison' && (
                <div className="w-full max-w-md rounded-3xl border border-light-200 bg-white p-6 shadow-lg shadow-brand-400/15">
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-sm font-semibold">
                    <span className="text-center text-dark-900">{compareA?.name || 'VIPB Fixed Income Fund'}</span>
                    <span className="flex size-7 items-center justify-center rounded-full bg-light-100 text-[10px] font-bold text-light-900">VS</span>
                    <span className="text-center text-dark-900">{compareB?.name || 'Ekush Stable Return Fund'}</span>
                  </div>
                  <dl className="mt-6 flex flex-col gap-5">
                    <div>
                      <dt className="text-center text-xs font-semibold uppercase tracking-wide text-light-900">1Y return</dt>
                      <dd className="mt-2 grid grid-cols-[1fr_auto_auto_1fr] items-center gap-2">
                        <span className="flex h-2 justify-end rounded-full bg-light-200">
                          <span className="h-full rounded-full bg-brand-700" style={{ width: '78%' }} />
                        </span>
                        <span className="w-14 text-right text-xs font-semibold text-brand-800">
                          {compareA?.return1Y != null ? `+${compareA.return1Y}%` : '+19.8%'}
                        </span>
                        <span className="w-14 text-left text-xs font-semibold text-brand-800">
                          {compareB?.return1Y != null ? `+${compareB.return1Y}%` : '+14.6%'}
                        </span>
                        <span className="flex h-2 rounded-full bg-light-200">
                          <span className="h-full rounded-full bg-brand-700" style={{ width: '58%' }} />
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-center text-xs font-semibold uppercase tracking-wide text-light-900">Fund size (AUM)</dt>
                      <dd className="mt-2 grid grid-cols-[1fr_auto_auto_1fr] items-center gap-2">
                        <span className="flex h-2 justify-end rounded-full bg-light-200">
                          <span className="h-full rounded-full bg-brand-700" style={{ width: '52%' }} />
                        </span>
                        <span className="w-16 text-right text-xs font-semibold text-brand-800">
                          {compareA?.aum ? formatMoney(compareA.aum, { compact: true }) : '৳ 40 Cr'}
                        </span>
                        <span className="w-16 text-left text-xs font-semibold text-brand-800">
                          {compareB?.aum ? formatMoney(compareB.aum, { compact: true }) : '৳ 59.6 Cr'}
                        </span>
                        <span className="flex h-2 rounded-full bg-light-200">
                          <span className="h-full rounded-full bg-brand-700" style={{ width: '74%' }} />
                        </span>
                      </dd>
                    </div>
                  </dl>
                </div>
              )}

              {activeTool === 'fund-details' && (
                <div className="w-full max-w-md rounded-3xl border border-light-200 bg-white p-6 shadow-lg shadow-brand-400/15">
                  <p className="text-lg font-semibold text-dark-900">Where your money goes</p>
                  <p className="text-xs text-light-900">{detailFund?.name || 'Ekush First Unit Fund'}</p>
                  <div className="mt-5 flex items-center gap-6">
                    <div
                      className="grid size-28 shrink-0 place-items-center rounded-full"
                      style={{
                        background: `conic-gradient(#155360 0% ${detailFund?.equityPct ?? 55}%, #2eb4cf ${detailFund?.equityPct ?? 55}% ${(detailFund?.equityPct ?? 55) + (detailFund?.bondsPct ?? 30)}%, #76d9ed ${(detailFund?.equityPct ?? 55) + (detailFund?.bondsPct ?? 30)}% 100%)`,
                      }}
                    >
                      <div className="grid size-16 place-items-center rounded-full bg-white text-xs font-bold text-dark-900">
                        100%
                      </div>
                    </div>
                    <ul className="flex flex-1 flex-col gap-2.5 text-sm">
                      <li className="flex items-center justify-between">
                        <span className="flex items-center gap-2 font-medium"><span className="size-2.5 rounded-full bg-brand-900" />Equity</span>
                        <span className="tabular text-light-900">{detailFund?.equityPct ?? 55}%</span>
                      </li>
                      <li className="flex items-center justify-between">
                        <span className="flex items-center gap-2 font-medium"><span className="size-2.5 rounded-full bg-brand-600" />Bonds</span>
                        <span className="tabular text-light-900">{detailFund?.bondsPct ?? 30}%</span>
                      </li>
                      <li className="flex items-center justify-between">
                        <span className="flex items-center gap-2 font-medium"><span className="size-2.5 rounded-full bg-brand-300" />Cash</span>
                        <span className="tabular text-light-900">{detailFund?.cashPct ?? 15}%</span>
                      </li>
                    </ul>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-light-100 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-light-900">Expense ratio</p>
                      <p className="mt-1 text-lg font-semibold text-brand-800">{detailFund?.expenseRatio ?? 1.5}%</p>
                    </div>
                    <div className="rounded-2xl bg-light-100 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-light-900">Exit load</p>
                      <p className="mt-1 text-lg font-semibold text-brand-800">{detailFund?.exitLoad ?? 1.0}%</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 10. BOLD FULL-WIDTH CONVERSION BANNER (Exact screenshot layout: Rounded photo card left + Bold Headline & White Button right) */}
      <section className="bg-gradient-to-r from-[#105c70] via-[#1c7d94] to-[#299cb6] py-16 text-white sm:py-20">
        <div className="mx-auto w-full max-w-5xl px-6 sm:px-10">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
            <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-2xl border-2 border-white/25 bg-white shadow-2xl">
              <img
                src="/images/journey-banner.jpg"
                alt="FundBridge investor community in Bangladesh"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 py-3 text-white">
                <span className="text-xs font-bold tracking-wide">FUNDBRIDGE COMMUNITY</span>
                <span className="rounded-full bg-secondary-500 px-2.5 py-0.5 text-[10px] font-bold text-dark-900">
                  {stats.totalFunds} Funds · {stats.totalOpenCampaigns} Campaigns
                </span>
              </div>
            </div>

            <div className="flex flex-col items-start gap-6">
              <h2 className="font-hero text-3xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl">
                Start your{' '}
                <span className="text-secondary-300">journey</span>{' '}
                with FundBridge
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-white px-6 text-sm font-semibold text-brand-800 shadow-md transition-colors hover:bg-brand-50"
                >
                  {isAuthenticated ? 'Open My Workspace' : 'Join Our Community'}
                </Link>
                <Link
                  to="/calculators"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-white/40 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20"
                >
                  Try SIP Calculator
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
