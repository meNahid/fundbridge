import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { fundService } from '../../services/fundService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button, ButtonLink } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Loader, ErrorState, EmptyState, Alert, SimulatedNote } from '../../components/common/index.js';
import { formatDate, formatMoney } from '../../utils/format.js';

export default function Watchlist() {
  const [removing, setRemoving] = useState(null);
  const [notice, setNotice] = useState(null);
  const load = useCallback(() => fundService.watchlist(), []);
  const watchlist = useFetch(load);

  const remove = async (fundId) => {
    setRemoving(fundId);
    setNotice(null);
    try {
      await fundService.removeWatch(fundId);
      await watchlist.reload();
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Investor workspace"
        title="Watchlist"
        description="Funds you follow. The watchlist does not create a holding or a request."
        actions={<ButtonLink to="/funds" variant="secondary">Find funds</ButtonLink>}
      />
      {notice && <Alert tone={notice.tone} className="mb-4">{notice.message}</Alert>}

      {watchlist.loading && <Loader label="Loading watchlist…" />}
      {watchlist.error && <ErrorState error={watchlist.error} onRetry={watchlist.reload} />}
      {!watchlist.loading && !watchlist.error && (watchlist.data?.length ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {watchlist.data.map((row) => (
              <Card key={row.id} className="flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link to={`/funds/${row.fund.id}`} className="text-base font-semibold text-navy hover:text-brand">
                      {row.fund.name}
                    </Link>
                    <p className="text-xs text-muted">{row.fund.category} · {row.fund.amc?.name}</p>
                  </div>
                  <span className="rounded-full bg-canvas px-2 py-0.5 text-[11px] text-muted">{row.fund.code}</span>
                </div>
                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-muted">Latest NAV</p>
                    <p className="text-lg font-semibold text-ink">{row.fund.latestNav ? Number(row.fund.latestNav.nav).toFixed(4) : '—'}</p>
                    <p className="text-[11px] text-muted">{row.fund.latestNav ? formatDate(row.fund.latestNav.navDate) : 'No NAV data'}</p>
                  </div>
                  <p className="text-xs text-muted">Min. {formatMoney(row.fund.minInvestment, { compact: true })}</p>
                </div>
                <div className="mt-4 flex gap-2">
                  <ButtonLink to={`/funds/${row.fund.id}`} size="sm" variant="secondary">Open</ButtonLink>
                  <Button size="sm" variant="ghost" loading={removing === row.fund.id} onClick={() => remove(row.fund.id)}>
                    Remove
                  </Button>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-6"><SimulatedNote>NAV values are sample data.</SimulatedNote></div>
        </>
      ) : (
        <EmptyState
          title="Your watchlist is empty"
          description="Open a fund and select “Add to watchlist” to follow it here."
          action={<ButtonLink to="/funds">Browse mutual funds</ButtonLink>}
        />
      ))}
    </div>
  );
}
