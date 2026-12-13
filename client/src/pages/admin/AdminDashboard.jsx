import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { ButtonLink } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { StatCard } from '../../components/common/Misc.jsx';
import { Loader, ErrorState, StatusBadge, SimulatedNote, EmptyState } from '../../components/common/index.js';
import { formatMoney, formatDate } from '../../utils/format.js';

const QUICK_LINKS = [
  { to: '/admin/users', label: 'Users and roles', text: 'Change roles and suspend accounts.' },
  { to: '/admin/campaigns', label: 'Campaign review', text: 'Approve, reject or request changes.' },
  { to: '/admin/investments', label: 'Investment requests', text: 'Decide simulated fund requests.' },
  { to: '/admin/audit-logs', label: 'Audit logs', text: 'Review privileged actions.' },
];

export default function AdminDashboard() {
  const loadStats = useCallback(() => adminService.stats(), []);
  const loadPending = useCallback(() => adminService.reviewCampaigns({ status: 'SUBMITTED', limit: 5 }), []);
  const stats = useFetch(loadStats);
  const pending = useFetch(loadPending);

  const data = stats.data;
  const totalContributions = data?.contributions?.totalSimulated ?? 0;
  const pendingRequests = data?.investmentRequests?.find((row) => row.status === 'PENDING');

  return (
    <div>
      <PageHeader
        eyebrow="Administration"
        title="Platform overview"
        description="Operational summary of the platform. All financial figures are simulated."
        actions={<ButtonLink to="/admin/campaigns">Review campaigns</ButtonLink>}
      />

      {stats.loading && <Loader label="Loading platform statistics…" />}
      {stats.error && <ErrorState error={stats.error} onRetry={stats.reload} />}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Registered users" value={data.users} hint="All roles" />
            <StatCard label="Active funds" value={data.activeFunds} hint="Published in the marketplace" tone="teal" />
            <StatCard label="Simulated contributions" value={formatMoney(totalContributions, { compact: true })} hint={`${data.contributions.count} contributions`} tone="neutral" />
            <StatCard
              label="Pending investment requests"
              value={pendingRequests?.count ?? 0}
              hint={pendingRequests ? formatMoney(pendingRequests.total, { compact: true }) : 'None'}
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card>
              <h2 className="text-base font-semibold text-navy">Campaigns by status</h2>
              {data.campaignsByStatus.length ? (
                <ul className="mt-3 divide-y divide-line">
                  {data.campaignsByStatus.map((row) => (
                    <li key={row.status} className="flex items-center justify-between gap-2 py-2">
                      <StatusBadge status={row.status} />
                      <span className="text-sm font-semibold text-ink">{row.count}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted">No campaigns have been created yet.</p>
              )}
            </Card>

            <Card>
              <h2 className="text-base font-semibold text-navy">Investment requests</h2>
              {data.investmentRequests.length ? (
                <ul className="mt-3 divide-y divide-line">
                  {data.investmentRequests.map((row) => (
                    <li key={row.status} className="flex items-center justify-between gap-2 py-2">
                      <StatusBadge status={row.status} />
                      <span className="text-sm text-muted">{row.count} · {formatMoney(row.total, { compact: true })}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted">No investment requests yet.</p>
              )}
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-navy">Complaints</h3>
                {data.complaintsByStatus.length ? (
                  <p className="mt-1 text-sm text-muted">
                    {data.complaintsByStatus.map((row) => `${row.status}: ${row.count}`).join(' · ')}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-muted">No complaints.</p>
                )}
              </div>
            </Card>
          </div>
        </>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_LINKS.map((link) => (
          <Card key={link.to}>
            <Link to={link.to} className="text-sm font-semibold text-brand hover:underline">{link.label}</Link>
            <p className="mt-1 text-xs text-muted">{link.text}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-navy">Campaigns waiting for review</h2>
          <Link to="/admin/campaigns" className="text-sm font-semibold text-brand hover:underline">Open queue</Link>
        </div>
        {pending.loading && <Loader label="Loading queue…" />}
        {pending.error && <ErrorState error={pending.error} onRetry={pending.reload} />}
        {!pending.loading && !pending.error && (pending.data?.items?.length ? (
          <ul className="mt-3 divide-y divide-line">
            {pending.data.items.map((campaign) => (
              <li key={campaign.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm font-semibold text-ink">{campaign.title}</p>
                  <p className="text-xs text-muted">{campaign.organizer?.organizationName} · submitted {formatDate(campaign.submittedAt)}</p>
                </div>
                <Link to="/admin/campaigns" className="text-sm font-semibold text-brand hover:underline">Review</Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState className="mt-3" title="Review queue is empty" description="No campaigns are waiting for review." />
        ))}
        <div className="mt-4"><SimulatedNote /></div>
      </Card>
    </div>
  );
}
