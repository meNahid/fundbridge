import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { portfolioService } from '../../services/portfolioService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button, ButtonLink } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { StatCard } from '../../components/common/Misc.jsx';
import { Loader, ErrorState, EmptyState, Alert, SimulatedNote, StatusBadge } from '../../components/common/index.js';
import { ConfirmDialog } from '../../components/common/Modal.jsx';
import { formatDate, formatMoney, formatNumber } from '../../utils/format.js';

export default function Requests() {
  const loadRequests = useCallback(() => portfolioService.requests(), []);
  const loadContributions = useCallback(() => portfolioService.contributions(), []);
  const requests = useFetch(loadRequests);
  const contributions = useFetch(loadContributions);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const cancel = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await portfolioService.cancelRequest(cancelTarget.id);
      setNotice({ tone: 'teal', message: 'Request cancelled.' });
      setCancelTarget(null);
      await requests.reload();
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Investor workspace"
        title="Requests and contributions"
        description="Track simulated mutual fund requests and crowdfunding contributions in one place. The two lists stay separate."
        actions={<ButtonLink to="/funds" variant="secondary">New fund request</ButtonLink>}
      />
      <SimulatedNote />
      {notice && <Alert tone={notice.tone} className="mt-4">{notice.message}</Alert>}

      {requests.data && (
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <StatCard label="Pending requests" value={requests.data.summary.pendingCount} hint={formatMoney(requests.data.summary.pendingAmount, { compact: true })} />
          <StatCard label="Approved requests" value={requests.data.summary.approvedCount} hint={formatMoney(requests.data.summary.approvedAmount, { compact: true })} tone="teal" />
          <StatCard label="Total contributed" value={contributions.data ? formatMoney(contributions.data.summary.totalContributed, { compact: true }) : '—'} hint={contributions.data ? `${contributions.data.summary.count} contributions` : ''} tone="neutral" />
        </div>
      )}

      <Card className="mt-6">
        <h2 className="text-base font-semibold text-navy">Simulated mutual fund requests</h2>
        {requests.loading && <Loader label="Loading requests…" />}
        {requests.error && <ErrorState error={requests.error} onRetry={requests.reload} />}
        {!requests.loading && !requests.error && (requests.data?.requests?.length ? (
          <div className="mt-3 overflow-x-auto">
            <table className="fb-table">
              <thead>
                <tr>
                  <th scope="col">Fund</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Type</th>
                  <th scope="col">Units</th>
                  <th scope="col">Status</th>
                  <th scope="col">Submitted</th>
                  <th scope="col">Note</th>
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {requests.data.requests.map((request) => (
                  <tr key={request.id}>
                    <td><Link to={`/funds/${request.fund.id}`} className="font-medium text-brand hover:underline">{request.fund.name}</Link></td>
                    <td>{formatMoney(request.amount)}</td>
                    <td className="text-xs text-muted">{request.type === 'SIP' ? 'SIP' : 'Lump sum'}</td>
                    <td>{request.units === null ? '—' : formatNumber(request.units, 4)}</td>
                    <td><StatusBadge status={request.status} /></td>
                    <td className="text-xs text-muted">{formatDate(request.createdAt)}</td>
                    <td className="max-w-[180px] text-xs text-muted">{request.reviewNote || request.note || '—'}</td>
                    <td>
                      {request.status === 'PENDING' && (
                        <Button size="sm" variant="ghost" onClick={() => setCancelTarget(request)}>Cancel</Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState className="mt-3" title="No requests yet" description="Open a fund and submit a simulated request." action={<ButtonLink size="sm" to="/funds">Browse funds</ButtonLink>} />
        ))}
      </Card>

      <Card className="mt-6">
        <h2 className="text-base font-semibold text-navy">Crowdfunding contributions</h2>
        {contributions.loading && <Loader label="Loading contributions…" />}
        {contributions.error && <ErrorState error={contributions.error} onRetry={contributions.reload} />}
        {!contributions.loading && !contributions.error && (contributions.data?.contributions?.length ? (
          <div className="mt-3 overflow-x-auto">
            <table className="fb-table">
              <thead>
                <tr>
                  <th scope="col">Campaign</th>
                  <th scope="col">Organizer</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Status</th>
                  <th scope="col">Campaign progress</th>
                  <th scope="col">Date</th>
                </tr>
              </thead>
              <tbody>
                {contributions.data.contributions.map((contribution) => {
                  const target = Number(contribution.campaign.targetAmount);
                  const raised = Number(contribution.campaign.raisedAmount);
                  const percent = target > 0 ? Math.min(100, (raised / target) * 100) : 0;
                  return (
                    <tr key={contribution.id}>
                      <td><Link to={`/crowdfunding/${contribution.campaign.id}`} className="font-medium text-brand hover:underline">{contribution.campaign.title}</Link></td>
                      <td className="text-sm">{contribution.campaign.organizer?.organizationName || '—'}</td>
                      <td>{formatMoney(contribution.amount)}</td>
                      <td><StatusBadge status={contribution.status} /></td>
                      <td>
                        <span className="text-xs text-muted">{percent.toFixed(1)}% · {formatMoney(raised, { compact: true })}</span>
                        <span className="block text-xs text-muted">Project: {contribution.campaign.status.replaceAll('_', ' ').toLowerCase()}</span>
                      </td>
                      <td className="text-xs text-muted">{formatDate(contribution.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState className="mt-3" title="No contributions yet" description="Support an open campaign to see it here." action={<ButtonLink size="sm" to="/crowdfunding">Browse campaigns</ButtonLink>} />
        ))}
      </Card>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={cancel}
        loading={busy}
        tone="danger"
        title="Cancel this request?"
        description={cancelTarget ? `Cancel the simulated request of ${formatMoney(cancelTarget.amount)} for ${cancelTarget.fund.name}?` : ''}
        confirmLabel="Cancel request"
      />
    </div>
  );
}
