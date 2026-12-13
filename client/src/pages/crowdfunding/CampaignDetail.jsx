import { useCallback, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { campaignService } from '../../services/campaignService.js';
import { documentService } from '../../services/documentService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button, ButtonLink } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Input, Textarea } from '../../components/common/Input.jsx';
import { StatusBadge, Loader, ErrorState, Alert, SimulatedNote, Badge } from '../../components/common/index.js';
import { Modal } from '../../components/common/Modal.jsx';
import { ProgressBar, InfoRow, Breadcrumb } from '../../components/common/Misc.jsx';
import { formatDate, formatDateTime, formatMoney, newRequestKey } from '../../utils/format.js';

export default function CampaignDetail() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [requestKey, setRequestKey] = useState('');
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const load = useCallback(() => campaignService.detail(id), [id]);
  const campaign = useFetch(load, [id]);

  const data = campaign.data;
  const progressLabel = useMemo(() => {
    if (!data) return '';
    return `${formatMoney(data.raisedAmount, { compact: true })} raised of ${formatMoney(data.targetAmount, { compact: true })}`;
  }, [data]);

  const openContribution = () => {
    setRequestKey(newRequestKey('contribution'));
    setAmount(data?.minContribution ? String(Number(data.minContribution)) : '');
    setMessage('');
    setError(null);
    setOpen(true);
  };

  const contribute = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = await campaignService.contribute(id, {
        amount: Number(amount),
        message: message.trim() || undefined,
        requestKey,
      });
      setOpen(false);
      setNotice({
        tone: 'teal',
        message: result.duplicate
          ? 'This simulated contribution was already recorded.'
          : 'Simulated contribution recorded. Progress updated from stored records.',
      });
      await campaign.reload();
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (campaign.loading) return <div className="fb-container py-12"><Loader label="Loading campaign…" /></div>;
  if (campaign.error) return <div className="fb-container py-12"><ErrorState error={campaign.error} onRetry={campaign.reload} /></div>;
  if (!data) return null;

  const canContribute = isAuthenticated && user.role === 'INVESTOR' && data.canContribute;

  return (
    <div className="fb-container py-8">
      <Breadcrumb items={[{ label: 'Crowdfunding', to: '/crowdfunding' }, { label: data.title }]} />
      <PageHeader
        eyebrow={`${data.category} · ${data.organizer?.organizationName}`}
        title={data.title}
        description={data.summary}
        actions={
          <>
            <StatusBadge status={data.status} />
            {data.isOwner && <ButtonLink to={`/organizer/campaigns/${data.id}`} variant="secondary">Manage campaign</ButtonLink>}
            {data.isAdmin && <ButtonLink to="/admin/campaigns" variant="secondary">Review queue</ButtonLink>}
          </>
        }
      />

      {notice && <Alert tone={notice.tone} className="mb-4">{notice.message}</Alert>}
      <SimulatedNote />

      <div className="mt-5 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Card>
            <ProgressBar value={data.progressPercent} label={progressLabel} />
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted">Raised</p>
                <p className="text-lg font-semibold text-navy">{formatMoney(data.raisedAmount)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted">Target</p>
                <p className="text-lg font-semibold text-ink">{formatMoney(data.targetAmount)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted">Deadline</p>
                <p className="text-lg font-semibold text-ink">{formatDate(data.deadline)}</p>
                <p className="text-xs text-muted">{data.isExpired ? 'Deadline passed' : `${data.daysLeft} days left`}</p>
              </div>
            </div>
            {data.status === 'OPEN' && !data.isExpired && data.remainingAmount > 0 && (
              <p className="mt-3 text-sm text-muted">Remaining to target: {formatMoney(data.remainingAmount)}</p>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-navy">About this campaign</h2>
            <div className="fb-prose mt-3 whitespace-pre-line text-sm">{data.description}</div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-navy">Use of funds</h2>
            <p className="mt-2 whitespace-pre-line text-sm text-ink">{data.useOfFunds}</p>
            {data.milestones && (
              <>
                <h3 className="mt-4 text-sm font-semibold text-navy">Milestones</h3>
                <p className="mt-1 whitespace-pre-line text-sm text-muted">{data.milestones}</p>
              </>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-navy">Risk disclosure</h2>
            <p className="mt-2 whitespace-pre-line text-sm text-ink">{data.riskDisclosure}</p>
            <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-warn">
              Contributions are simulated in this prototype. In a real crowdfunding project, contributions can be at risk
              and are usually not liquid.
            </p>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-navy">Campaign documents</h2>
            {data.documents?.length ? (
              <ul className="mt-3 divide-y divide-line">
                {data.documents.map((doc) => (
                  <li key={doc.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div>
                      <p className="text-sm font-medium text-ink">{doc.title}</p>
                      <p className="text-xs text-muted">{doc.type.replaceAll('_', ' ')} · {formatDate(doc.sourceDate || doc.createdAt)} · {doc.uploadedBy?.name}</p>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => documentService.download(doc)}>Download</Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">No documents have been published for this campaign.</p>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-navy">Updates</h2>
            {data.updates?.length ? (
              <ul className="mt-3 space-y-4">
                {data.updates.map((update) => (
                  <li key={update.id} className="border-l-2 border-teal/40 pl-4">
                    <p className="text-sm font-semibold text-ink">{update.title}</p>
                    <p className="text-xs text-muted">{formatDateTime(update.createdAt)} · {update.author?.name}</p>
                    <p className="mt-1 whitespace-pre-line text-sm text-muted">{update.body}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">No updates have been posted yet.</p>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-navy">Recent contributions</h2>
            <p className="mt-1 text-xs text-muted">Amounts are simulated. Investor identities are limited for public view.</p>
            {data.contributions?.length ? (
              <ul className="mt-3 divide-y divide-line text-sm">
                {data.contributions.map((contribution) => (
                  <li key={contribution.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div>
                      <p className="font-medium text-ink">{contribution.investor?.name}</p>
                      {contribution.message && <p className="text-xs text-muted">“{contribution.message}”</p>}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-ink">{formatMoney(contribution.amount)}</p>
                      <p className="text-xs text-muted">{formatDate(contribution.createdAt)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">No contributions have been recorded yet.</p>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="text-base font-semibold text-navy">Support this campaign</h2>
            <dl className="mt-2">
              <InfoRow label="Minimum contribution" value={formatMoney(data.minContribution)} />
              <InfoRow label="Maximum per contribution" value={data.maxContribution === null ? 'No limit set' : formatMoney(data.maxContribution)} />
              <InfoRow label="Status"><StatusBadge status={data.status} /></InfoRow>
              <InfoRow label="Organizer verification">
                <Badge tone={data.organizer?.verificationStatus === 'VERIFIED' ? 'ok' : 'warn'}>
                  {data.organizer?.verificationStatus || 'Unknown'}
                </Badge>
              </InfoRow>
            </dl>
            <div className="mt-4">
              {canContribute ? (
                <Button className="w-full" onClick={openContribution}>Simulated contribution</Button>
              ) : (
                <p className="rounded-xl bg-canvas px-3 py-2 text-xs text-muted">
                  {!isAuthenticated
                    ? 'Sign in with an investor account to contribute.'
                    : user.role !== 'INVESTOR'
                      ? 'Only investor accounts can contribute.'
                      : data.isExpired
                        ? 'The deadline has passed, so contributions are closed.'
                        : `Contributions are not open while the campaign is ${data.status.toLowerCase().replaceAll('_', ' ')}.`}
                </p>
              )}
            </div>
            <p className="mt-3 text-xs text-muted">FundBridge never asks for card or bank details. All contributions are simulated.</p>
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-navy">Organizer</h2>
            <p className="mt-1 text-sm font-semibold text-ink">{data.organizer?.organizationName}</p>
            <p className="text-xs text-muted">Contact: {data.organizer?.user?.name}</p>
            <p className="mt-2 text-xs text-muted">
              Organizer profiles are reviewed by administrators. Verification shows identity review only, not a financial
              guarantee.
            </p>
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-navy">Ask about this campaign</h2>
            <p className="mt-1 text-sm text-muted">
              The assistant can summarise the published proposal and risk disclosure, and cites the sources it used.
            </p>
            <ButtonLink to={`/assistant?campaignId=${data.id}`} variant="secondary" className="mt-3">Ask the assistant</ButtonLink>
          </Card>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Simulated contribution"
        description="This records a simulated contribution and updates campaign progress. No real money moves."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)} disabled={submitting}>Cancel</Button>
            <Button onClick={contribute} loading={submitting}>Confirm contribution</Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={contribute}>
          {error && <Alert tone="danger">{error.message}</Alert>}
          <div className="rounded-xl bg-canvas p-3 text-xs text-muted">
            Minimum {formatMoney(data.minContribution)}
            {data.maxContribution !== null ? ` · Maximum ${formatMoney(data.maxContribution)}` : ''} · Remaining to target {formatMoney(data.remainingAmount)}
          </div>
          <Input label="Amount (BDT)" type="number" min="1" step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} />
          <Textarea label="Message to the organizer (optional)" rows={3} maxLength={500} value={message} onChange={(e) => setMessage(e.target.value)} />
          <p className="text-xs text-muted">Request reference: {requestKey}</p>
        </form>
      </Modal>
    </div>
  );
}
