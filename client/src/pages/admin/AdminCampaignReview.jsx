import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService.js';
import { campaignService } from '../../services/campaignService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Select, Textarea } from '../../components/common/Input.jsx';
import { Loader, ErrorState, Alert, StatusBadge, Badge, EmptyState } from '../../components/common/index.js';
import { Modal } from '../../components/common/Modal.jsx';
import { Pagination, ProgressBar, InfoRow } from '../../components/common/Misc.jsx';
import { formatDate, formatMoney } from '../../utils/format.js';

const ACTIONS_BY_STATUS = {
  SUBMITTED: [{ action: 'START_REVIEW', label: 'Start review', variant: 'primary' }],
  UNDER_REVIEW: [
    { action: 'APPROVE', label: 'Approve', variant: 'teal' },
    { action: 'REQUEST_CHANGES', label: 'Request changes', variant: 'secondary' },
    { action: 'REJECT', label: 'Reject', variant: 'danger' },
  ],
  APPROVED: [{ action: 'OPEN', label: 'Open for contributions', variant: 'primary' }],
  OPEN: [
    { action: 'MARK_COMPLETED', label: 'Mark completed', variant: 'teal' },
    { action: 'MARK_UNSUCCESSFUL', label: 'Mark unsuccessful', variant: 'secondary' },
    { action: 'SUSPEND', label: 'Suspend', variant: 'danger' },
  ],
  FUNDED: [{ action: 'MARK_COMPLETED', label: 'Mark completed', variant: 'teal' }],
  SUSPENDED: [
    { action: 'OPEN', label: 'Reopen', variant: 'primary' },
    { action: 'MARK_COMPLETED', label: 'Mark completed', variant: 'teal' },
  ],
};

const NOTE_REQUIRED = ['REJECT', 'REQUEST_CHANGES', 'SUSPEND'];

export default function AdminCampaignReview() {
  const [status, setStatus] = useState('SUBMITTED');
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const load = useCallback(() => adminService.reviewCampaigns({ status, page, limit: 15 }), [status, page]);
  const queue = useFetch(load, [status, page]);

  useEffect(() => setPage(1), [status]);

  const openDetail = async (id) => {
    setDetailId(id);
    setDetail(null);
    setDetailLoading(true);
    setNote('');
    setNotice(null);
    try {
      const data = await campaignService.detail(id);
      setDetail(data);
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setDetailLoading(false);
    }
  };

  const review = async (action) => {
    if (NOTE_REQUIRED.includes(action) && !note.trim()) {
      setNotice({ tone: 'danger', message: 'A note is required for this decision.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      await campaignService.review(detailId, { action, note: note.trim() || undefined });
      setNotice({ tone: 'teal', message: 'Decision recorded and the organizer was notified.' });
      setDetailId(null);
      setDetail(null);
      await queue.reload();
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setBusy(false);
    }
  };

  const actions = detail ? ACTIONS_BY_STATUS[detail.status] || [] : [];

  return (
    <div>
      <PageHeader
        eyebrow="Administration"
        title="Campaign review"
        description="Review submitted campaigns, check documents, then approve, reject or request changes. Transitions are enforced by the server."
      />
      {notice && <Alert tone={notice.tone} className="mb-4">{notice.message}</Alert>}

      <Card className="mb-4 flex flex-wrap items-end gap-3 p-4">
        <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className="w-56">
          <option value="ALL">All statuses</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="UNDER_REVIEW">Under review</option>
          <option value="CHANGES_REQUESTED">Changes requested</option>
          <option value="APPROVED">Approved</option>
          <option value="OPEN">Open</option>
          <option value="FUNDED">Funded</option>
          <option value="COMPLETED">Completed</option>
          <option value="REJECTED">Rejected</option>
          <option value="SUSPENDED">Suspended</option>
        </Select>
        <p className="text-xs text-muted">A note is required when you reject, request changes or suspend a campaign.</p>
      </Card>

      {queue.loading && <Loader label="Loading campaigns…" />}
      {queue.error && <ErrorState error={queue.error} onRetry={queue.reload} />}
      {!queue.loading && !queue.error && queue.data && (queue.data.items.length ? (
        <>
          <Card className="overflow-x-auto p-0">
            <table className="fb-table">
              <thead>
                <tr>
                  <th scope="col">Campaign</th>
                  <th scope="col">Organizer</th>
                  <th scope="col">Target</th>
                  <th scope="col">Status</th>
                  <th scope="col">Submitted</th>
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {queue.data.items.map((campaign) => (
                  <tr key={campaign.id}>
                    <td>
                      <p className="font-medium text-ink">{campaign.title}</p>
                      <p className="text-xs text-muted">{campaign.category} · {campaign._count?.documents ?? 0} document(s)</p>
                    </td>
                    <td className="text-sm">
                      {campaign.organizer?.organizationName}
                      <Badge tone={campaign.organizer?.verificationStatus === 'VERIFIED' ? 'ok' : 'warn'} className="ml-1">
                        {campaign.organizer?.verificationStatus}
                      </Badge>
                    </td>
                    <td className="text-sm">{formatMoney(campaign.targetAmount, { compact: true })}</td>
                    <td><StatusBadge status={campaign.status} /></td>
                    <td className="text-xs text-muted">{formatDate(campaign.submittedAt)}</td>
                    <td>
                      <Button size="sm" variant="secondary" onClick={() => openDetail(campaign.id)}>Open review</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pagination meta={queue.data.meta} onPage={setPage} />
        </>
      ) : (
        <EmptyState title="No campaigns in this status" description="Change the status filter to see other campaigns." />
      ))}

      <Modal
        open={Boolean(detailId)}
        onClose={() => { setDetailId(null); setDetail(null); }}
        title={detail ? detail.title : 'Loading campaign…'}
        description={detail ? `${detail.category} · ${detail.organizer?.organizationName}` : ''}
        size="xl"
        footer={
          detail && actions.length ? (
            actions.map((action) => (
              <Button key={action.action} variant={action.variant} loading={busy} onClick={() => review(action.action)}>
                {action.label}
              </Button>
            ))
          ) : (
            <Button variant="secondary" onClick={() => setDetailId(null)}>Close</Button>
          )
        }
      >
        {detailLoading && <Loader label="Loading campaign detail…" />}
        {detail && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={detail.status} />
              <span className="text-xs text-muted">Deadline {formatDate(detail.deadline)}</span>
            </div>
            <ProgressBar value={detail.progressPercent} label={`${formatMoney(detail.raisedAmount)} of ${formatMoney(detail.targetAmount)}`} />
            <p className="text-sm text-muted">{detail.summary}</p>
            <div className="whitespace-pre-line rounded-xl bg-canvas p-3 text-sm text-ink">{detail.description}</div>
            <dl>
              <InfoRow label="Use of funds" />
              <dd className="-mt-1 mb-2 whitespace-pre-line text-sm text-muted">{detail.useOfFunds}</dd>
              {detail.milestones && (
                <>
                  <InfoRow label="Milestones" />
                  <dd className="-mt-1 mb-2 whitespace-pre-line text-sm text-muted">{detail.milestones}</dd>
                </>
              )}
              <InfoRow label="Risk disclosure" />
              <dd className="-mt-1 whitespace-pre-line text-sm text-muted">{detail.riskDisclosure}</dd>
            </dl>
            <div>
              <p className="text-sm font-semibold text-navy">Documents</p>
              {detail.documents?.length ? (
                <ul className="mt-1 space-y-1 text-sm text-muted">
                  {detail.documents.map((doc) => (
                    <li key={doc.id}>{doc.title} · {doc.type.replaceAll('_', ' ')} · {formatDate(doc.sourceDate || doc.createdAt)}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-warn">No documents are attached. Do not approve without evidence.</p>
              )}
            </div>
            {detail.reviewNote && <Alert tone="warn" title="Previous reviewer note">{detail.reviewNote}</Alert>}
            {actions.length > 0 && (
              <Textarea
                label="Reviewer note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                hint="Required for reject, request changes or suspend."
              />
            )}
            <div className="flex flex-wrap gap-2">
              <Link to={`/crowdfunding/${detail.id}`} className="text-sm font-semibold text-brand hover:underline">
                Open public page
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
