import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { portfolioService } from '../../services/portfolioService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button, ButtonLink } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { StatCard } from '../../components/common/Misc.jsx';
import { Loader, ErrorState, EmptyState, Alert, SimulatedNote, StatusBadge } from '../../components/common/index.js';
import { ChartCard, AllocationPieChart, ActivityBarChart } from '../../components/charts/ChartCard.jsx';
import { formatDate, formatMoney, formatNumber } from '../../utils/format.js';

export default function Portfolio() {
  const [downloadError, setDownloadError] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const load = useCallback(() => portfolioService.portfolio(), []);
  const portfolio = useFetch(load);

  const download = async () => {
    setDownloading(true);
    setDownloadError(null);
    try {
      await portfolioService.downloadReport();
    } catch (error) {
      setDownloadError(error);
    } finally {
      setDownloading(false);
    }
  };

  const data = portfolio.data;

  return (
    <div>
      <PageHeader
        eyebrow="Investor workspace"
        title="My portfolio"
        description="Mutual fund holdings and crowdfunding participation stay separate. Crowdfunding is never shown as a traded market value."
        actions={
          <>
            <Button variant="secondary" onClick={download} loading={downloading}>Download report</Button>
            <ButtonLink to="/portfolio/requests">Requests & contributions</ButtonLink>
          </>
        }
      />
      <SimulatedNote />
      {downloadError && <Alert tone="danger" className="mt-4">{downloadError.message}</Alert>}
      {portfolio.loading && <Loader label="Loading portfolio…" />}
      {portfolio.error && <ErrorState error={portfolio.error} onRetry={portfolio.reload} />}

      {data && (
        <>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Invested (approved requests)" value={formatMoney(data.totals.invested, { compact: true })} hint="Simulated" />
            <StatCard label="Units held" value={formatNumber(data.totals.units, 4)} hint="Sum of approved simulated units" tone="neutral" />
            <StatCard
              label="Current value"
              value={data.totals.currentValue === null ? 'Not available' : formatMoney(data.totals.currentValue, { compact: true })}
              hint="Uses latest stored NAV only"
              tone="teal"
            />
            <StatCard
              label="Gain or loss"
              value={data.totals.gain === null ? 'Not available' : formatMoney(data.totals.gain, { compact: true })}
              hint={data.totals.gain === null ? 'Needs complete NAV data' : 'Simulated change'}
            />
          </div>

          <Card className="mt-6">
            <h2 className="text-base font-semibold text-navy">Mutual fund holdings</h2>
            <p className="mt-1 text-sm text-muted">Each holding comes from an approved simulated investment request. Value is shown only when NAV data exists.</p>
            {data.fundHoldings.length ? (
              <div className="mt-3 overflow-x-auto">
                <table className="fb-table">
                  <thead>
                    <tr>
                      <th scope="col">Fund</th>
                      <th scope="col">Category</th>
                      <th scope="col">Invested</th>
                      <th scope="col">Units</th>
                      <th scope="col">Latest NAV</th>
                      <th scope="col">Current value</th>
                      <th scope="col">Gain / loss</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.fundHoldings.map((holding) => (
                      <tr key={holding.fundId}>
                        <td>
                          <Link to={`/funds/${holding.fundId}`} className="font-medium text-brand hover:underline">{holding.fundName}</Link>
                          <span className="block text-xs text-muted">{holding.fundCode}</span>
                        </td>
                        <td className="text-sm">{holding.category || '—'}</td>
                        <td>{formatMoney(holding.invested)}</td>
                        <td>{formatNumber(holding.units, 4)}</td>
                        <td>
                          {holding.latestNav ? (
                            <>
                              {formatNumber(holding.latestNav.nav, 4)}
                              <span className="block text-xs text-muted">{formatDate(holding.latestNav.navDate)}</span>
                            </>
                          ) : (
                            <span className="text-xs text-warn">No NAV data</span>
                          )}
                        </td>
                        <td>{holding.currentValue === null ? <span className="text-xs text-warn">Not valued</span> : formatMoney(holding.currentValue)}</td>
                        <td className={holding.gain === null ? 'text-xs text-muted' : holding.gain >= 0 ? 'text-ok' : 'text-danger'}>
                          {holding.gain === null ? '—' : `${formatMoney(holding.gain)} (${holding.gainPercent}%)`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {data.fundHoldings.some((h) => h.valuationNote) && (
                  <p className="mt-2 text-xs text-warn">
                    {data.fundHoldings.filter((h) => h.valuationNote).map((h) => h.valuationNote).join(' ')}
                  </p>
                )}
              </div>
            ) : (
              <EmptyState className="mt-3" title="No fund holdings yet" description="Submit a simulated investment request and wait for an administrator to approve it." action={<ButtonLink size="sm" to="/funds">Browse funds</ButtonLink>} />
            )}
          </Card>

          <Card className="mt-6">
            <h2 className="text-base font-semibold text-navy">Crowdfunding participation</h2>
            <p className="mt-1 text-sm text-muted">Shown at contribution amount and project status. This value is not liquid and is not a market price.</p>
            {data.crowdfunding.contributions.length ? (
              <div className="mt-3 overflow-x-auto">
                <table className="fb-table">
                  <thead>
                    <tr>
                      <th scope="col">Campaign</th>
                      <th scope="col">Category</th>
                      <th scope="col">Amount</th>
                      <th scope="col">Project status</th>
                      <th scope="col">Deadline</th>
                      <th scope="col">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.crowdfunding.contributions.map((contribution) => (
                      <tr key={contribution.id}>
                        <td><Link to={`/crowdfunding/${contribution.campaign.id}`} className="font-medium text-brand hover:underline">{contribution.campaign.title}</Link></td>
                        <td className="text-sm">{contribution.campaign.category}</td>
                        <td>{formatMoney(contribution.amount)}</td>
                        <td><StatusBadge status={contribution.campaign.status} /></td>
                        <td className="text-xs text-muted">{formatDate(contribution.campaign.deadline)}</td>
                        <td className="text-xs text-muted">{formatDate(contribution.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-2 text-xs text-muted">Total simulated contributions: {formatMoney(data.crowdfunding.totalContributed)}</p>
              </div>
            ) : (
              <EmptyState className="mt-3" title="No contributions yet" description="Support an open campaign to see participation here." action={<ButtonLink size="sm" to="/crowdfunding">Browse campaigns</ButtonLink>} />
            )}
          </Card>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <ChartCard title="Category exposure (funds)" description="Invested amount by fund category. Excludes crowdfunding.">
              <AllocationPieChart data={data.charts.categoryExposure.map((row) => ({ name: row.category, value: row.value }))} />
            </ChartCard>
            <ChartCard title="Activity" description="Simulated transactions per month.">
              <ActivityBarChart data={data.charts.activity} />
            </ChartCard>
          </div>

          <Card className="mt-6">
            <h2 className="text-base font-semibold text-navy">Notes and limitations</h2>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted">
              {data.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </div>
  );
}
