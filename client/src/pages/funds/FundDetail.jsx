import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowUpRight,
  Bookmark,
  Building2,
  Download,
  GitCompareArrows,
  MessageSquareText,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { fundService } from '../../services/fundService.js';
import { portfolioService } from '../../services/portfolioService.js';
import { documentService } from '../../services/documentService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { SkyBandHeader } from '../../components/common/SkyBandHeader.jsx';
import { Button, ButtonLink } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { StatusBadge, Loader, ErrorState, Alert, SimulatedNote } from '../../components/common/index.js';
import { InfoRow, Glossary } from '../../components/common/Misc.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Input, Textarea } from '../../components/common/Input.jsx';
import { ChartCard, NavLineChart } from '../../components/charts/ChartCard.jsx';
import { formatDate, formatMoney, formatNumber, newRequestKey } from '../../utils/format.js';

const RANGES = ['1M', '3M', '6M', '1Y', 'ALL'];

export default function FundDetail() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [range, setRange] = useState('1Y');
  const [watchlisted, setWatchlisted] = useState(false);
  const [watchBusy, setWatchBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [requestOpen, setRequestOpen] = useState(false);
  const [requestKey, setRequestKey] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState(null);

  const loadFund = useCallback(() => fundService.detail(id), [id]);
  const loadNav = useCallback(() => fundService.nav(id, range), [id, range]);
  const fund = useFetch(loadFund, [id]);
  const nav = useFetch(loadNav, [id, range]);

  const navPoints = useMemo(
    () =>
      (nav.data?.points || []).map((p) => ({
        date: new Date(p.date).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }),
        nav: Number(p.nav),
      })),
    [nav.data],
  );

  useEffect(() => {
    let active = true;
    if (isAuthenticated && user?.role === 'INVESTOR') {
      fundService
        .watchlist()
        .then((rows) => {
          if (active) setWatchlisted(rows.some((row) => String(row.fund.id) === String(id)));
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [id, isAuthenticated, user]);

  const toggleWatch = async () => {
    setWatchBusy(true);
    try {
      if (watchlisted) await fundService.removeWatch(id);
      else await fundService.addWatch(Number(id));
      setWatchlisted(!watchlisted);
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setWatchBusy(false);
    }
  };

  const openRequest = () => {
    setRequestKey(newRequestKey('fund-request'));
    setAmount(fund.data?.minInvestment ? String(Number(fund.data.minInvestment)) : '');
    setNote('');
    setRequestError(null);
    setRequestOpen(true);
  };

  const submitRequest = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setRequestError(null);
    try {
      const result = await portfolioService.createRequest({
        fundId: Number(id),
        amount: Number(amount),
        requestKey,
        note: note.trim() || undefined,
      });
      setRequestOpen(false);
      setNotice({
        tone: 'teal',
        message: result.duplicate
          ? 'This simulated request was already recorded.'
          : 'Simulated investment request submitted. An administrator will review it.',
      });
    } catch (error) {
      setRequestError(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (fund.loading) {
    return (
      <div className="fb-container pb-16 pt-36">
        <Loader label="Loading mutual fund details..." />
      </div>
    );
  }
  if (fund.error) {
    return (
      <div className="fb-container pb-16 pt-36">
        <ErrorState error={fund.error} onRetry={fund.reload} />
      </div>
    );
  }
  if (!fund.data) return null;

  const data = fund.data;
  const latest = data.latestNav;
  const amcCode = data.amc?.shortCode || (data.amc?.name || 'FB').slice(0, 3).toUpperCase();
  const returnVal = nav.data?.summary?.returnPercent;
  const equityPct = data.equityPct ?? 60;
  const bondsPct = data.bondsPct ?? 25;
  const cashPct = data.cashPct ?? Math.max(0, 100 - equityPct - bondsPct);

  return (
    <div className="bg-light-50 pb-16">
      <SkyBandHeader
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Mutual Funds', to: '/funds' },
          ...(data.amc?.id ? [{ label: data.amc.name, to: `/amc/${data.amc.id}` }] : []),
          { label: data.name },
        ]}
        leadingVisual={
          <div
            className="flex size-14 items-center justify-center rounded-2xl text-sm font-bold text-white shadow-soft sm:size-16"
            style={{ backgroundColor: data.amc?.accentColor || '#248da2' }}
          >
            {amcCode}
          </div>
        }
        title={data.name}
        badges={
          <>
            <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-900">
              {data.category}
            </span>
            <span className="rounded-full border border-light-300 bg-white/85 px-3 py-1 text-xs font-medium text-dark-900">
              {data.fundType === 'OPEN_END' ? 'Open-End Mutual Fund' : 'Closed-End Mutual Fund'}
            </span>
            <span className="rounded-full border border-light-300 bg-white/85 px-3 py-1 text-xs font-medium text-light-900">
              Code: {data.code}
            </span>
            <StatusBadge status={data.riskLevel} />
          </>
        }
        description={data.amc ? `Managed by ${data.amc.name} · Custodian: ${data.amc.custodian || 'BSEC Approved Bank'}` : undefined}
        actions={
          <>
            <ButtonLink
              to={`/compare?ids=${data.id}`}
              variant="secondary"
              className="inline-flex items-center gap-1.5 rounded-xl border-light-300 bg-white/95"
            >
              <GitCompareArrows className="size-4 text-brand-700" />
              Compare
            </ButtonLink>
            {isAuthenticated && user?.role === 'INVESTOR' && (
              <Button variant="secondary" onClick={toggleWatch} loading={watchBusy} className="rounded-xl bg-white/95">
                <Bookmark className={`size-4 ${watchlisted ? 'fill-brand-700 text-brand-700' : 'text-dark-700'}`} />
                {watchlisted ? 'Watchlisted' : 'Watchlist'}
              </Button>
            )}
            {isAuthenticated && user?.role === 'INVESTOR' ? (
              <Button onClick={openRequest} className="rounded-xl bg-brand-700 hover:bg-brand-800">
                Invest via FundBridge
                <ArrowUpRight className="size-4" />
              </Button>
            ) : !isAuthenticated ? (
              <ButtonLink to="/login" className="rounded-xl bg-brand-700 hover:bg-brand-800">
                Sign in to Invest
                <ArrowUpRight className="size-4" />
              </ButtonLink>
            ) : null}
          </>
        }
      >
        {/* Bini 4-card KPI Strip inside SkyBand */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/80 bg-white/95 px-4 py-3.5 shadow-xs">
            <p className="text-xs font-medium text-light-900">Latest NAV</p>
            <p className="tabular mt-1 text-2xl font-bold text-dark-900">
              {latest ? `৳ ${Number(latest.nav).toFixed(4)}` : '—'}
            </p>
            <p className="mt-0.5 text-xs text-light-900">{latest ? `as of ${formatDate(latest.navDate)}` : 'No NAV recorded'}</p>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/95 px-4 py-3.5 shadow-xs">
            <p className="text-xs font-medium text-light-900">{range === 'ALL' ? 'Total' : range} NAV Change</p>
            <p
              className={`tabular mt-1 text-2xl font-bold ${
                returnVal === null || returnVal === undefined
                  ? 'text-dark-900'
                  : returnVal >= 0
                  ? 'text-green-600'
                  : 'text-red-600'
              }`}
            >
              {returnVal === null || returnVal === undefined ? 'Not available' : `${returnVal >= 0 ? '+' : ''}${returnVal}%`}
            </p>
            <p className="mt-0.5 text-xs text-light-900">From stored historical NAV</p>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/95 px-4 py-3.5 shadow-xs">
            <p className="text-xs font-medium text-light-900">Minimum SIP / Investment</p>
            <p className="tabular mt-1 text-2xl font-bold text-dark-900">{formatMoney(data.minInvestment)}</p>
            <p className="mt-0.5 text-xs text-light-900">Start monthly or one-time</p>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/95 px-4 py-3.5 shadow-xs">
            <p className="text-xs font-medium text-light-900">Expense Ratio / Exit Load</p>
            <p className="tabular mt-1 text-2xl font-bold text-brand-900">
              {data.expenseRatio === null ? '—' : `${Number(data.expenseRatio).toFixed(2)}%`}
              <span className="text-sm font-medium text-light-900">
                {' '}
                / {data.exitLoad === null || data.exitLoad === undefined ? '0%' : `${Number(data.exitLoad).toFixed(2)}%`}
              </span>
            </p>
            <p className="mt-0.5 text-xs text-light-900">Annual management & exit fee</p>
          </div>
        </div>
      </SkyBandHeader>

      <div className="fb-container mt-8">
        {notice && <Alert tone={notice.tone} className="mb-4">{notice.message}</Alert>}
        <SimulatedNote />

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.55fr_1fr]">
          {/* Left Main Column */}
          <div className="space-y-6">
            <ChartCard
              title="NAV Performance History"
              description={`Net Asset Value curve for the ${range === 'ALL' ? 'full available history' : range} window.`}
              action={
                <div className="inline-flex flex-wrap gap-1 rounded-xl border border-light-300 bg-light-100 p-1">
                  {RANGES.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setRange(option)}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                        range === option ? 'bg-brand-700 text-white shadow-xs' : 'text-dark-700 hover:bg-white'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              }
            >
              {nav.loading ? (
                <Loader label="Loading NAV history..." />
              ) : nav.error ? (
                <ErrorState error={nav.error} onRetry={nav.reload} />
              ) : (
                <NavLineChart data={navPoints} label="NAV" />
              )}
              {nav.data && nav.data.points.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-light-200 pt-3 text-xs text-light-900">
                  <span>
                    Latest stored NAV: <strong className="tabular text-dark-900">৳ {formatNumber(nav.data.summary?.latest?.nav, 4)}</strong> on{' '}
                    {formatDate(nav.data.summary?.latest?.navDate)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-brand-800">
                    <TrendingUp className="size-3.5" />
                    {nav.data.points.length} recorded data points
                  </span>
                </div>
              )}
            </ChartCard>

            {/* Where Your Money Goes (Bini Allocation Donut + Bar) */}
            {(data.equityPct != null || data.bondsPct != null || data.cashPct != null) && (
              <Card className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-dark-900">Where your money goes</h2>
                    <p className="mt-0.5 text-sm text-light-900">
                      Target asset class split across Bangladeshi equities, treasury/corporate bonds, and liquid cash.
                    </p>
                  </div>
                </div>

                {/* Stacked Bar */}
                <div className="mt-5 flex h-3.5 w-full overflow-hidden rounded-full bg-light-100">
                  <div style={{ width: `${equityPct}%`, backgroundColor: '#155360' }} title={`Equity ${equityPct}%`} />
                  <div style={{ width: `${bondsPct}%`, backgroundColor: '#2eb4cf' }} title={`Bonds ${bondsPct}%`} />
                  <div style={{ width: `${cashPct}%`, backgroundColor: '#76d9ed' }} title={`Cash ${cashPct}%`} />
                </div>

                <div className="mt-6 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
                  <div
                    className="grid size-28 shrink-0 place-items-center rounded-full"
                    style={{
                      background: `conic-gradient(#155360 0% ${equityPct}%, #2eb4cf ${equityPct}% ${equityPct + bondsPct}%, #76d9ed ${equityPct + bondsPct}% 100%)`,
                    }}
                  >
                    <div className="grid size-16 place-items-center rounded-full bg-white text-xs font-bold text-dark-900 shadow-xs">
                      100%
                    </div>
                  </div>
                  <div className="grid w-full flex-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-light-200 bg-light-75 px-4 py-3">
                      <span className="flex items-center gap-2 text-xs font-medium text-light-900">
                        <span className="size-2.5 rounded-full bg-[#155360]" />
                        Equities (DSE)
                      </span>
                      <p className="tabular mt-1 text-xl font-bold text-dark-900">{equityPct}%</p>
                    </div>
                    <div className="rounded-xl border border-light-200 bg-light-75 px-4 py-3">
                      <span className="flex items-center gap-2 text-xs font-medium text-light-900">
                        <span className="size-2.5 rounded-full bg-[#2eb4cf]" />
                        Fixed Income / Bonds
                      </span>
                      <p className="tabular mt-1 text-xl font-bold text-dark-900">{bondsPct}%</p>
                    </div>
                    <div className="rounded-xl border border-light-200 bg-light-75 px-4 py-3">
                      <span className="flex items-center gap-2 text-xs font-medium text-light-900">
                        <span className="size-2.5 rounded-full bg-[#76d9ed]" />
                        Money Market & Cash
                      </span>
                      <p className="tabular mt-1 text-xl font-bold text-dark-900">{cashPct}%</p>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            <Card className="p-6">
              <h2 className="text-lg font-bold text-dark-900">Investment Objective & Strategy</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-dark-700">{data.objective}</p>
            </Card>

            <Card className="p-6">
              <h2 className="text-lg font-bold text-dark-900">Prospectus & Regulatory Documents</h2>
              <p className="mt-1 text-sm text-light-900">Published by the Asset Management Company or FundBridge compliance desk.</p>
              {data.documents?.length ? (
                <ul className="mt-4 divide-y divide-light-200">
                  {data.documents.map((doc) => (
                    <li key={doc.id} className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                      <div>
                        <p className="text-sm font-semibold text-dark-900">{doc.title}</p>
                        <p className="text-xs text-light-900">
                          {doc.type.replaceAll('_', ' ')} · {formatDate(doc.sourceDate || doc.createdAt)}
                        </p>
                      </div>
                      <Button size="sm" variant="secondary" onClick={() => documentService.download(doc)}>
                        <Download className="size-3.5" />
                        Download
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-light-900">No documents are attached to this fund yet.</p>
              )}
            </Card>

            <Card className="border-amber-200/80 bg-amber-50/40 p-6">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-700" />
                <div>
                  <h2 className="text-base font-bold text-dark-900">Risk Disclosures & Important Notes</h2>
                  <ul className="mt-2.5 list-inside list-disc space-y-1.5 text-xs leading-relaxed text-dark-700 sm:text-sm">
                    <li>Mutual fund investments are subject to market risks. Past NAV performance does not guarantee future returns.</li>
                    <li>NAV data in this academic prototype is seeded historical/sample data for simulation and analysis.</li>
                    <li>Expense ratio and applicable exit loads reduce the net return kept by investors.</li>
                    <li>All investment requests submitted inside FundBridge are simulated for educational evaluation only.</li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Cyan Bini Highlight Callout */}
            <div className="rounded-3xl bg-brand-500 p-6 text-white shadow-soft">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-100">Plan your investment</p>
              <h3 className="mt-1.5 text-xl font-bold text-white">Project this fund’s SIP growth</h3>
              <p className="mt-1.5 text-sm text-white/90">
                Use {data.name} inside Bini-style SIP or Income Tax rebate calculators to see 10-year compounding & tax savings.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to="/calculators/mutual-fund-calculator"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-dark-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-dark-800"
                >
                  Open MF Calculator
                  <ArrowUpRight className="size-3.5" />
                </Link>
                <Link
                  to={`/compare?ids=${data.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/20 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/30"
                >
                  Compare Funds
                </Link>
              </div>
            </div>

            <Card className="p-6">
              <h2 className="text-base font-bold text-dark-900">Key Fund Facts</h2>
              <dl className="mt-3">
                <InfoRow label="Fund code" value={data.code} />
                <InfoRow label="Category" value={data.category} />
                <InfoRow label="Fund type" value={data.fundType === 'OPEN_END' ? 'Open-End' : 'Closed-End'} />
                <InfoRow label="Risk level">
                  <StatusBadge status={data.riskLevel} />
                </InfoRow>
                <InfoRow label="Minimum investment" value={formatMoney(data.minInvestment)} />
                <InfoRow
                  label={<Glossary term="Expense ratio" definition="The yearly fund management cost as a percentage of net assets." />}
                >
                  {data.expenseRatio === null ? '—' : `${Number(data.expenseRatio).toFixed(2)}%`}
                </InfoRow>
                <InfoRow label="Exit load" value={data.exitLoad === null || data.exitLoad === undefined ? '0.00%' : `${Number(data.exitLoad).toFixed(2)}%`} />
                <InfoRow label={<Glossary term="AUM" definition="Assets Under Management: total market value managed by this fund." />}>
                  {data.aum === null ? '—' : formatMoney(data.aum, { compact: true })}
                </InfoRow>
                <InfoRow label="Inception date" value={formatDate(data.inceptionDate)} />
                <InfoRow label="Last disclosure" value={formatDate(data.disclosureDate)} />
              </dl>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-dark-900">AMC & Custodian</h2>
                {data.amc?.id && (
                  <Link to={`/amc/${data.amc.id}`} className="text-xs font-semibold text-brand-800 hover:underline">
                    View AMC →
                  </Link>
                )}
              </div>
              <dl className="mt-3">
                <InfoRow label="Asset Manager" value={data.amc?.name || '—'} />
                <InfoRow label="Custodian Bank">
                  <span className="inline-flex items-center gap-1.5 text-dark-900">
                    <Building2 className="size-3.5 text-brand-700" />
                    {data.amc?.custodian || 'BSEC Approved Bank'}
                  </span>
                </InfoRow>
                <InfoRow label="Fund Manager" value={data.manager?.user?.name || 'AMC Investment Committee'} />
                <InfoRow label="Designation" value={data.manager?.designation || 'Portfolio Manager'} />
              </dl>
              {data.amc?.description && <p className="mt-3 text-xs leading-relaxed text-light-900">{data.amc.description}</p>}
            </Card>

            <Card className="p-6">
              <h2 className="text-base font-bold text-dark-900">Ask FundBridge AI</h2>
              <p className="mt-1.5 text-sm text-light-900">
                Have questions about fees, exit load, or suitability of {data.name}? Ask the grounded AI advisor.
              </p>
              <ButtonLink to={`/assistant?fundId=${data.id}`} variant="secondary" className="mt-4 w-full justify-center rounded-xl">
                <MessageSquareText className="size-4 text-brand-700" />
                Ask about this fund
              </ButtonLink>
            </Card>
          </div>
        </div>
      </div>

      <Modal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        title="Simulated investment request"
        description="This creates a request for administrator review. No real funds are debited."
        footer={
          <>
            <Button variant="secondary" onClick={() => setRequestOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={submitRequest} loading={submitting}>
              Submit request
            </Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={submitRequest}>
          {requestError && <Alert tone="danger">{requestError.message}</Alert>}
          <div className="rounded-xl bg-light-75 p-3 text-xs text-light-900">
            Minimum investment for this fund is <strong className="text-dark-900">{formatMoney(data.minInvestment)}</strong>. Units are
            allocated on the server using the latest approved NAV.
          </div>
          <Input
            label="Amount (BDT)"
            type="number"
            min="1"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <Textarea label="Note (optional)" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          <p className="text-xs text-light-900">Request reference: {requestKey}</p>
        </form>
      </Modal>
    </div>
  );
}
