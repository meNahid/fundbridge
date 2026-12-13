import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { portfolioService } from '../../services/portfolioService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { ButtonLink } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { StatCard, ProgressBar } from '../../components/common/Misc.jsx';
import { StatusBadge, Loader, ErrorState, EmptyState, SimulatedNote, Badge } from '../../components/common/index.js';
import { ChartCard, ActivityBarChart, AllocationPieChart } from '../../components/charts/ChartCard.jsx';
import { formatDate, formatMoney, formatNumber } from '../../utils/format.js';

export default function Dashboard() {
  const { user } = useAuth();
  const loadPortfolio = useCallback(() => portfolioService.portfolio(), []);
  const loadRequests = useCallback(() => portfolioService.requests(), []);
  const portfolio = useFetch(loadPortfolio);
  const requests = useFetch(loadRequests);

  const data = portfolio.data;

  return (
    <div>
      <PageHeader
        eyebrow="Investor overview"
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'investor'}`}
        description="Fund holdings and crowdfunding participation are shown separately. All amounts are simulated."
        actions={
          <>
            <ButtonLink to="/funds">Explore funds</ButtonLink>
            <ButtonLink to="/crowdfunding" variant="secondary">Find campaigns</ButtonLink>
          </>
        }
      />

      {portfolio.loading && <Loader label="Loading your portfolio…" />}
      {portfolio.error && <ErrorState error={portfolio.error} onRetry={portfolio.reload} />}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Fund units invested" value={formatMoney(data.totals.invested, { compact: true })} hint="Simulated approved requests" />
            <StatCard
              label="Current fund value"
              value={data.totals.currentValue === null ? 'Not available' : formatMoney(data.totals.currentValue, { compact: true })}
              hint={data.totals.currentValue === null ? 'No NAV data for one or more holdings' : 'Valued with the latest stored NAV'}
              tone="teal"
            />
            <StatCard label="Crowdfunding contributions" value={formatMoney(data.totals.totalContributed, { compact: true })} hint={`${data.crowdfunding.count} simulated contributions`} tone="neutral" />
            <StatCard
              label="Gain or loss (valued holdings)"
              value={data.totals.gain === null ? 'Not available' : formatMoney(data.totals.gain, { compact: true })}
              hint={data.totals.gain === null ? 'Needs NAV data' : 'Difference from invested amount'}
              tone="brand"
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <ChartCard title="Activity, last six months" description="Simulated requests and contributions by month.">
              <ActivityBarChart data={data.charts.activity} />
            </ChartCard>
            <ChartCard title="Allocation" description="Fund holdings and crowdfunding are different asset types. They are not merged into one value.">
              <AllocationPieChart data={data.charts.allocation} />
            </ChartCard>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold text-navy">Mutual fund holdings</h2>
                <Link to="/portfolio" className="text-sm font-semibold text-brand hover:underline">Open portfolio</Link>
              </div>
              {data.fundHoldings.length ? (
                <ul className="divide-y divide-line">
                  {data.fundHoldings.slice(0, 4).map((holding) => (
                    <li key={holding.fundId} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div>
                        <Link to={`/funds/${holding.fundId}`} className="text-sm font-semibold text-ink hover:text-brand">{holding.fundName}</Link>
                        <p className="text-xs text-muted">{formatNumber(holding.units, 4)} units · {holding.category || 'Unclassified'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-ink">{formatMoney(holding.invested)}</p>
                        <p className="text-xs text-muted">{holding.currentValue === null ? 'Not valued' : `Value ${formatMoney(holding.currentValue)}`}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState title="No fund holdings yet" description="Approve a simulated investment request to see holdings here." action={<ButtonLink size="sm" to="/funds">Browse funds</ButtonLink>} />
              )}
            </Card>

            <Card>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold text-navy">Crowdfunding participation</h2>
                <Link to="/portfolio/requests" className="text-sm font-semibold text-brand hover:underline">All activity</Link>
              </div>
              {data.crowdfunding.contributions.length ? (
                <ul className="divide-y divide-line">
                  {data.crowdfunding.contributions.slice(0, 4).map((contribution) => (
                    <li key={contribution.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div className="min-w-0">
                        <Link to={`/crowdfunding/${contribution.campaign.id}`} className="text-sm font-semibold text-ink hover:text-brand">
                          {contribution.campaign.title}
                        </Link>
                        <p className="text-xs text-muted">{formatDate(contribution.createdAt)} · Project status <Badge tone="neutral">{contribution.campaign.status}</Badge></p>
                      </div>
                      <p className="text-sm font-semibold text-ink">{formatMoney(contribution.amount)}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState title="No contributions yet" description="Contributions to open campaigns appear here." action={<ButtonLink size="sm" to="/crowdfunding">Browse campaigns</ButtonLink>} />
              )}
            </Card>
          </div>

          <Card className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-navy">Recent investment requests</h2>
              <Link to="/portfolio/requests" className="text-sm font-semibold text-brand hover:underline">View all</Link>
            </div>
            {requests.loading && <Loader label="Loading requests…" />}
            {requests.error && <ErrorState error={requests.error} onRetry={requests.reload} />}
            {requests.data?.requests?.length ? (
              <div className="overflow-x-auto">
                <table className="fb-table">
                  <thead>
                    <tr>
                      <th scope="col">Fund</th>
                      <th scope="col">Amount</th>
                      <th scope="col">Type</th>
                      <th scope="col">Status</th>
                      <th scope="col">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.data.requests.slice(0, 5).map((request) => (
                      <tr key={request.id}>
                        <td><Link to={`/funds/${request.fund.id}`} className="font-medium text-brand hover:underline">{request.fund.name}</Link></td>
                        <td>{formatMoney(request.amount)}</td>
                        <td className="text-xs text-muted">{request.type === 'SIP' ? 'SIP' : 'Lump sum'}</td>
                        <td><StatusBadge status={request.status} /></td>
                        <td className="text-xs text-muted">{formatDate(request.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              !requests.loading && <p className="text-sm text-muted">You have not submitted any simulated investment requests yet.</p>
            )}
          </Card>

          <Card className="mt-6">
            <h2 className="text-base font-semibold text-navy">Data notes</h2>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted">
              {data.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <div className="mt-3"><SimulatedNote /></div>
          </Card>
        </>
      )}
    </div>
  );
}
