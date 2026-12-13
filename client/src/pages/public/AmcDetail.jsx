import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronRight, ExternalLink } from 'lucide-react';
import { publicService } from '../../services/publicService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { SkyBandHeader } from '../../components/common/SkyBandHeader.jsx';
import { Loader, ErrorState } from '../../components/common/index.js';
import { formatMoney, formatNumber } from '../../utils/format.js';

function getPhilosophyPillars(amc) {
  return [
    {
      num: '01',
      title: 'Research-backed fundamentals',
      desc: `${amc.name} evaluates listed Bangladeshi companies on cashflow durability, earnings quality, and balance-sheet strength rather than short-term price noise.`,
    },
    {
      num: '02',
      title: 'Governance & regulatory compliance',
      desc: 'Portfolios are structured strictly under Bangladesh Securities and Exchange Commission (BSEC) mutual fund rules with independent trustee oversight.',
    },
    {
      num: '03',
      title: 'Custodian ring-fencing',
      desc: `Investor fund assets are safeguarded separately by ${amc.custodian || 'a BSEC-licensed custodian bank'}, isolated from the AMC’s corporate balance sheet.`,
    },
    {
      num: '04',
      title: 'Long-term SIP compounding',
      desc: 'Open-end schemes are built to let individual investors accumulate units consistently every month and benefit from long-horizon rupee-cost averaging.',
    },
  ];
}

function getFaqs(amc) {
  const minSip =
    amc.funds?.length > 0
      ? Math.min(...amc.funds.map((f) => Number(f.minInvestment || 1000)))
      : 1000;
  return [
    {
      q: `What is the minimum SIP for ${amc.name} funds?`,
      a: `You can begin a Systematic Investment Plan (SIP) or simulated unit request across ${amc.name} funds starting from ${formatMoney(minSip)}.`,
    },
    {
      q: `Who acts as the custodian for ${amc.name}?`,
      a: `Assets of funds managed by ${amc.name} are safeguarded by ${amc.custodian || 'an independent BSEC-approved custodian bank'} in accordance with Bangladesh mutual fund regulations.`,
    },
    {
      q: `How do I compare all mutual funds run by ${amc.name}?`,
      a: 'Use the "Compare AMC Funds" button above or click any fund row in the table to inspect historical NAV charts, asset allocation splits, and expense ratios.',
    },
    {
      q: `Does FundBridge hold investor money when submitting a request for ${amc.name}?`,
      a: 'All investment requests on FundBridge follow the BSEC trustee-custodian separation model in simulation mode — funds belong to the scheme custodian account, never an intermediary wallet.',
    },
  ];
}

function riskLabel(level) {
  if (!level) return '—';
  const map = { LOW: 'Low', MODERATE: 'Medium', HIGH: 'High', VERY_HIGH: 'Very High' };
  return map[level] || level;
}

export default function AmcDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(0);

  const load = useCallback(() => publicService.amcDetail(id), [id]);
  const { data: amc, loading, error, reload } = useFetch(load, [id]);

  if (loading) {
    return (
      <div className="fb-container pb-16 pt-36">
        <Loader label="Loading asset management company..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="fb-container pb-16 pt-36">
        <ErrorState error={error} onRetry={reload} />
      </div>
    );
  }

  if (!amc) return null;

  const shortBadge = (amc.shortCode || amc.name.slice(0, 3)).toUpperCase();
  const compareIds = (amc.funds || []).slice(0, 4).map((f) => f.id);
  const philosophy = getPhilosophyPillars(amc);
  const faqs = getFaqs(amc);

  return (
    <div className="bg-light-50 pb-24">
      <SkyBandHeader
        breadcrumbs={[
          { label: 'AMC', to: '/amc' },
          { label: amc.name },
        ]}
        leadingVisual={
          <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-light-300 bg-white p-1 shadow-xs sm:size-14">
            <span
              className="flex size-full items-center justify-center rounded-md text-xs font-bold tracking-tight text-white"
              style={{ backgroundColor: amc.accentColor || '#248da2' }}
            >
              {shortBadge}
            </span>
          </div>
        }
        title={amc.name}
        badges={
          <>
            <span className="inline-flex items-center rounded-full border border-light-300 bg-white px-4 py-1 text-xs font-medium text-dark-900 sm:text-sm">
              Asset Management Company
            </span>
            <span className="inline-flex items-center rounded-full border border-light-300 bg-white px-4 py-1 text-xs font-medium text-dark-900 sm:text-sm">
              BSEC Regulated
            </span>
            {amc.establishedYear && (
              <span className="inline-flex items-center rounded-full border border-light-300 bg-white px-4 py-1 text-xs font-medium text-dark-900 sm:text-sm">
                Founded {amc.establishedYear}
              </span>
            )}
          </>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            {compareIds.length >= 2 ? (
              <Link
                to={`/compare?ids=${compareIds.join(',')}`}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-700 px-6 text-sm font-medium text-white transition-colors hover:bg-brand-800 active:bg-brand-900"
              >
                Compare {shortBadge} Funds
              </Link>
            ) : (
              <Link
                to="/funds"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-700 px-6 text-sm font-medium text-white transition-colors hover:bg-brand-800"
              >
                Explore Mutual Funds
              </Link>
            )}
            {amc.website && (
              <a
                href={amc.website}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-light-300 bg-white px-4 text-sm font-medium text-dark-900 transition-colors hover:bg-light-50"
              >
                Website
                <ExternalLink className="size-3.5 text-light-900" />
              </a>
            )}
          </div>
        }
      />

      <div className="fb-container relative z-20 flex flex-col gap-14 pt-6">
        {/* Funds by AMC Section */}
        <section aria-labelledby="funds-heading" className="flex flex-col gap-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="funds-heading" className="text-xl font-semibold tracking-tight text-dark-900 sm:text-2xl">
              Funds by {amc.name}
            </h2>
            <span className="tabular text-xs font-medium text-light-900">
              {amc.fundCount} active {amc.fundCount === 1 ? 'fund' : 'funds'}
              {amc.totalAum ? ` · Combined AUM ${formatMoney(amc.totalAum, { compact: true })}` : ''}
            </span>
          </div>

          {/* Mobile Fund Cards (bini.com.bd mobile list style) */}
          <ul className="flex flex-col gap-3 md:hidden">
            {(amc.funds || []).map((fund) => (
              <li key={fund.id}>
                <Link
                  to={`/funds/${fund.id}`}
                  className="flex items-start gap-3 rounded-2xl border border-light-300 bg-white p-4 transition-colors hover:bg-light-50 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none"
                >
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-light-300 bg-white p-1">
                    <span
                      className="flex size-full items-center justify-center rounded-md text-[10px] font-bold text-white"
                      style={{ backgroundColor: amc.accentColor || '#248da2' }}
                    >
                      {shortBadge}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-dark-900">{fund.name}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-light-900">
                      <span>{fund.category}</span>
                      <span>
                        1Y{' '}
                        <span className={`tabular font-medium ${fund.return1Y >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {fund.return1Y !== null && fund.return1Y !== undefined
                            ? `${fund.return1Y >= 0 ? '+' : ''}${fund.return1Y}%`
                            : '--'}
                        </span>
                      </span>
                      <span>{riskLabel(fund.riskLevel)} risk</span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {/* Desktop Funds Table (exact Bini AMC detail table) */}
          <div
            role="region"
            aria-label={`Funds by ${amc.name}`}
            className="hidden overflow-x-auto rounded-2xl border border-light-300 bg-white md:block"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-light-100">
                <tr className="border-b border-light-300">
                  <th scope="col" className="w-[34%] px-4 py-4 text-sm font-medium whitespace-nowrap text-dark-700 text-left">
                    Name
                  </th>
                  <th scope="col" className="px-4 py-4 text-sm font-medium whitespace-nowrap text-dark-700 text-left">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-4 text-sm font-medium whitespace-nowrap text-dark-700 text-right">
                    Latest NAV
                  </th>
                  <th scope="col" className="px-4 py-4 text-sm font-medium whitespace-nowrap text-dark-700 text-right">
                    Total
                  </th>
                  <th scope="col" className="px-4 py-4 text-sm font-medium whitespace-nowrap text-dark-700 text-right">
                    1Y
                  </th>
                  <th scope="col" className="px-4 py-4 text-sm font-medium whitespace-nowrap text-dark-700 text-right">
                    6M
                  </th>
                  <th scope="col" className="px-4 py-4 text-sm font-medium whitespace-nowrap text-dark-700 text-right">
                    Risk
                  </th>
                </tr>
              </thead>
              <tbody>
                {(amc.funds || []).map((fund) => (
                  <tr
                    key={fund.id}
                    onClick={() => navigate(`/funds/${fund.id}`)}
                    className="cursor-pointer border-b border-light-200 last:border-b-0 transition-colors hover:bg-light-50"
                  >
                    <td className="min-w-64 px-4 py-4 align-middle">
                      <Link
                        to={`/funds/${fund.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-3 rounded focus-visible:outline-none"
                      >
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-light-300 bg-white p-1">
                          <span
                            className="flex size-full items-center justify-center rounded-md text-[10px] font-bold text-white"
                            style={{ backgroundColor: amc.accentColor || '#248da2' }}
                          >
                            {shortBadge}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-base font-medium text-dark-900">{fund.name}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 align-middle text-light-900">
                      {fund.category}
                    </td>
                    <td className="tabular whitespace-nowrap px-4 py-4 text-right align-middle font-medium text-dark-900">
                      {fund.latestNav ? `৳ ${formatNumber(fund.latestNav.nav, 2)}` : '--'}
                    </td>
                    <td className="tabular whitespace-nowrap px-4 py-4 text-right align-middle">
                      {fund.returnTotal !== null && fund.returnTotal !== undefined ? (
                        <span className={`font-medium ${fund.returnTotal >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {fund.returnTotal >= 0 ? '+' : ''}
                          {fund.returnTotal}%
                        </span>
                      ) : (
                        <span className="text-light-700">--</span>
                      )}
                    </td>
                    <td className="tabular whitespace-nowrap px-4 py-4 text-right align-middle">
                      {fund.return1Y !== null && fund.return1Y !== undefined ? (
                        <span className={`font-medium ${fund.return1Y >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {fund.return1Y >= 0 ? '+' : ''}
                          {fund.return1Y}%
                        </span>
                      ) : (
                        <span className="text-light-700">--</span>
                      )}
                    </td>
                    <td className="tabular whitespace-nowrap px-4 py-4 text-right align-middle">
                      {fund.return6M !== null && fund.return6M !== undefined ? (
                        <span className={`font-medium ${fund.return6M >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {fund.return6M >= 0 ? '+' : ''}
                          {fund.return6M}%
                        </span>
                      ) : (
                        <span className="text-light-700">--</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right align-middle text-dark-900">
                      {riskLabel(fund.riskLevel)}
                    </td>
                  </tr>
                ))}
                {(!amc.funds || amc.funds.length === 0) && (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-sm text-light-900">
                      No active mutual funds are currently published for this AMC.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* About AMC Section */}
        <section aria-labelledby="about-heading" className="flex flex-col gap-4">
          <h2 id="about-heading" className="text-xl font-semibold tracking-tight text-dark-900 sm:text-2xl">
            About {amc.name}
          </h2>
          <div className="flex flex-col gap-3 text-base leading-7 text-light-900">
            <p>{amc.description}</p>
            <p>
              {amc.establishedYear ? `Founded in ${amc.establishedYear}, ` : ''}
              {amc.name} manages {amc.fundCount} active mutual {amc.fundCount === 1 ? 'fund' : 'funds'} on FundBridge
              {amc.totalAum ? ` representing ${formatMoney(amc.totalAum, { compact: true })} in combined assets under management` : ''}.
              Independent custodial safekeeping is provided by{' '}
              <strong className="font-medium text-dark-900">{amc.custodian || 'a BSEC-licensed custodian bank'}</strong>.
            </p>
          </div>
        </section>

        {/* Bini Numbered Investment Philosophy Section */}
        <section aria-labelledby="philosophy-heading" className="flex flex-col gap-5">
          <h2 id="philosophy-heading" className="text-xl font-semibold tracking-tight text-dark-900 sm:text-2xl">
            Investment philosophy
          </h2>
          <ol className="overflow-hidden rounded-2xl border border-light-300 bg-white divide-y divide-light-200">
            {philosophy.map((item) => (
              <li
                key={item.num}
                className="grid min-h-20 gap-1 px-6 py-6 sm:grid-cols-[2.75rem_minmax(0,18.5rem)_minmax(0,1fr)] sm:items-center sm:gap-4"
              >
                <span className="tabular text-sm font-semibold text-brand-800">{item.num}</span>
                <h3 className="text-lg font-medium text-dark-900">{item.title}</h3>
                <p className="text-sm leading-5 text-light-900">{item.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Bini Individual Card FAQ Accordion */}
        <section aria-labelledby="faq-heading" className="flex flex-col gap-5">
          <h2 id="faq-heading" className="text-xl font-semibold tracking-tight text-dark-900 sm:text-2xl">
            Frequently asked questions
          </h2>
          <div className="flex flex-col gap-4">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="rounded-2xl bg-white shadow-card">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 rounded-2xl px-6 py-5 text-left sm:px-8 sm:py-6"
                  >
                    <span className="text-base font-semibold text-dark-900 sm:text-xl">{item.q}</span>
                    <span
                      aria-hidden="true"
                      className={`flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isOpen
                          ? 'border-transparent bg-brand-500 text-dark-900'
                          : 'border-light-300 bg-white text-dark-900'
                      }`}
                    >
                      <ChevronRight
                        className={`size-5 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}
                      />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 text-sm leading-relaxed text-light-900 sm:px-8 sm:pb-7 sm:text-base">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
