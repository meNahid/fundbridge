import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { campaignService } from '../../services/campaignService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button, ButtonLink } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { StatusBadge, Loader, ErrorState, EmptyState, Alert, SimulatedNote } from '../../components/common/index.js';
import { ProgressBar } from '../../components/common/Misc.jsx';
import { formatDate, formatMoney } from '../../utils/format.js';

export default function MyCampaigns() {
  const navigate = useNavigate();
  const [notice, setNotice] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const load = useCallback(() => campaignService.mine(), []);
  const campaigns = useFetch(load);

  const submit = async (campaign) => {
    setBusyId(campaign.id);
    setNotice(null);
    try {
      await campaignService.submit(campaign.id);
      setNotice({ tone: 'teal', message: 'Campaign submitted for review.' });
      await campaigns.reload();
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Organizer workspace"
        title="My campaigns"
        description="Draft, submit and track campaigns. Only administrators can approve, reject or open a campaign."
        actions={<Button onClick={() => navigate('/organizer/campaigns/new')}>New campaign</Button>}
      />
      {notice && <Alert tone={notice.tone} className="mb-4">{notice.message}</Alert>}
      <SimulatedNote>All campaign amounts and contributions are simulated.

      </SimulatedNote>

      <div className="mt-4">
        {campaigns.loading && <Loader label="Loading your campaigns…" />}
        {campaigns.error && <ErrorState error={campaigns.error} onRetry={campaigns.reload} />}
        {!campaigns.loading && !campaigns.error && (campaigns.data?.length ? (
          <div className="space-y-4">
            {campaigns.data.map((campaign) => {
              const canSubmit = ['DRAFT', 'CHANGES_REQUESTED'].includes(campaign.status);
              return (
                <Card key={campaign.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link to={`/organizer/campaigns/${campaign.id}`} className="text-base font-semibold text-navy hover:text-brand">
                          {campaign.title}
                        </Link>
                        <StatusBadge status={campaign.status} />
                      </div>
                      <p className="mt-1 text-xs text-muted">
                        {campaign.category} · Deadline {formatDate(campaign.deadline)} · {campaign._count?.documents ?? 0} document(s)
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <ButtonLink to={`/organizer/campaigns/${campaign.id}`} size="sm" variant="secondary">Manage</ButtonLink>
                      <ButtonLink to={`/crowdfunding/${campaign.id}`} size="sm" variant="ghost">Public page</ButtonLink>
                      {canSubmit && (
                        <Button size="sm" loading={busyId === campaign.id} onClick={() => submit(campaign)}>
                          Submit for review
                        </Button>
                      )}
                    </div>
                  </div>

                  {campaign.reviewNote && (
                    <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-warn">
                      <span className="font-semibold">Reviewer note: </span>
                      {campaign.reviewNote}
                    </p>
                  )}

                  <div className="mt-4">
                    <ProgressBar
                      value={campaign.progressPercent}
                      label={`${formatMoney(campaign.raisedAmount, { compact: true })} of ${formatMoney(campaign.targetAmount, { compact: true })}`}
                    />
                    <p className="mt-1 text-xs text-muted">
                      {campaign.status === 'SUBMITTED' || campaign.status === 'UNDER_REVIEW'
                        ? 'Waiting for administrator review.'
                        : campaign.daysLeft > 0
                          ? `${campaign.daysLeft} days left`
                          : 'Deadline passed'}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No campaigns yet"
            description="Create a campaign draft, add supporting documents, then submit it for administrator review."
            action={<ButtonLink to="/organizer/campaigns/new">Create your first campaign</ButtonLink>}
          />
        ))}
      </div>
    </div>
  );
}
