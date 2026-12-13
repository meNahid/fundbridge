import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { campaignService } from '../../services/campaignService.js';
import { documentService } from '../../services/documentService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button, ButtonLink } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Input, Select, Textarea } from '../../components/common/Input.jsx';
import { Loader, ErrorState, Alert, StatusBadge, SimulatedNote, Badge } from '../../components/common/index.js';
import { ProgressBar, InfoRow } from '../../components/common/Misc.jsx';
import { formatDate, formatDateTime, formatMoney, todayInput } from '../../utils/format.js';

const LIFECYCLE = ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'OPEN', 'FUNDED', 'COMPLETED'];

function statusStep(status) {
  if (status === 'REJECTED' || status === 'CANCELLED' || status === 'SUSPENDED' || status === 'UNSUCCESSFUL') return -1;
  return LIFECYCLE.indexOf(status);
}

export default function CampaignManage() {
  const { id } = useParams();
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(null);
  const [updateForm, setUpdateForm] = useState({ title: '', body: '' });
  const [docForm, setDocForm] = useState({ title: '', type: 'CAMPAIGN_PROPOSAL', sourceDate: todayInput(), file: null });

  const load = useCallback(() => campaignService.detail(id), [id]);
  const campaign = useFetch(load, [id]);

  useEffect(() => {
    const data = campaign.data;
    if (!data) return;
    setForm({
      title: data.title,
      summary: data.summary,
      description: data.description,
      category: data.category,
      targetAmount: String(data.targetAmount),
      minContribution: String(data.minContribution),
      maxContribution: data.maxContribution === null ? '' : String(data.maxContribution),
      deadline: new Date(data.deadline).toISOString().slice(0, 10),
      useOfFunds: data.useOfFunds,
      milestones: data.milestones || '',
      riskDisclosure: data.riskDisclosure,
    });
  }, [campaign.data]);

  if (campaign.loading) return <Loader label="Loading campaign…" />;
  if (campaign.error) return <ErrorState error={campaign.error} onRetry={campaign.reload} />;
  if (!campaign.data || !form) return null;

  const data = campaign.data;
  const editable = ['DRAFT', 'CHANGES_REQUESTED'].includes(data.status);
  const canSubmit = ['DRAFT', 'CHANGES_REQUESTED'].includes(data.status);
  const step = statusStep(data.status);

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const run = async (action, successMessage) => {
    setBusy(true);
    setNotice(null);
    try {
      await action();
      setNotice({ tone: 'teal', message: successMessage });
      await campaign.reload();
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setBusy(false);
    }
  };

  const save = (event) => {
    event.preventDefault();
    const payload = {
      title: form.title.trim(),
      summary: form.summary.trim(),
      description: form.description.trim(),
      category: form.category,
      targetAmount: Number(form.targetAmount),
      minContribution: Number(form.minContribution),
      deadline: form.deadline,
      useOfFunds: form.useOfFunds.trim(),
      riskDisclosure: form.riskDisclosure.trim(),
    };
    if (form.maxContribution !== '') payload.maxContribution = Number(form.maxContribution);
    if (form.milestones.trim()) payload.milestones = form.milestones.trim();
    run(() => campaignService.update(id, payload), 'Campaign saved.');
  };

  const uploadDocument = (event) => {
    event.preventDefault();
    if (!docForm.file) {
      setNotice({ tone: 'danger', message: 'Choose a file to upload.' });
      return;
    }
    const body = new FormData();
    body.append('file', docForm.file);
    body.append('title', docForm.title || docForm.file.name);
    body.append('type', docForm.type);
    if (docForm.sourceDate) body.append('sourceDate', docForm.sourceDate);
    run(async () => {
      await campaignService.uploadDocument(id, body);
      setDocForm({ title: '', type: 'CAMPAIGN_PROPOSAL', sourceDate: todayInput(), file: null });
    }, 'Document uploaded.');
  };

  const postUpdate = (event) => {
    event.preventDefault();
    run(async () => {
      await campaignService.addUpdate(id, updateForm);
      setUpdateForm({ title: '', body: '' });
    }, 'Update posted.');
  };

  return (
    <div>
      <PageHeader
        eyebrow={`${data.category} · ${data.organizer?.organizationName}`}
        title={data.title}
        description="Manage campaign content, supporting documents and updates. Approvals are administrator decisions."
        actions={
          <>
            <StatusBadge status={data.status} />
            <ButtonLink to={`/crowdfunding/${data.id}`} variant="secondary">Public page</ButtonLink>
          </>
        }
      />
      {notice && <Alert tone={notice.tone} className="mb-4">{notice.message}</Alert>}
      <SimulatedNote />

      <div className="mt-4 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card>
            <h2 className="text-base font-semibold text-navy">Lifecycle</h2>
            <ol className="mt-3 grid gap-2 sm:grid-cols-2">
              {LIFECYCLE.map((stage, index) => {
                const reached = step >= index;
                return (
                  <li
                    key={stage}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                      reached ? 'border-teal/30 bg-teal-light text-teal-dark' : 'border-line bg-canvas text-muted'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${reached ? 'bg-teal' : 'bg-line'}`} aria-hidden="true" />
                    {stage.replaceAll('_', ' ')}
                  </li>
                );
              })}
            </ol>
            {step === -1 && <Alert tone="warn" className="mt-3">Current status: {data.status.replaceAll('_', ' ')}. See the reviewer note below.</Alert>}
            {data.reviewNote && (
              <Alert tone={data.status === 'REJECTED' ? 'danger' : 'warn'} className="mt-3" title="Reviewer note">
                {data.reviewNote}
              </Alert>
            )}
            {canSubmit && (
              <Button className="mt-4" loading={busy} onClick={() => run(() => campaignService.submit(id), 'Campaign submitted for review.')}>
                Submit for review
              </Button>
            )}
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-navy">Campaign content</h2>
            {editable ? (
              <form className="mt-3 space-y-4" onSubmit={save}>
                <Input label="Title" value={form.title} onChange={set('title')} required />
                <Textarea label="Summary" rows={3} value={form.summary} onChange={set('summary')} required />
                <Textarea label="Description" rows={6} value={form.description} onChange={set('description')} required />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Category" value={form.category} onChange={set('category')} required />
                  <Input label="Deadline" type="date" value={form.deadline} onChange={set('deadline')} required />
                  <Input label="Target (BDT)" type="number" min="1" step="0.01" value={form.targetAmount} onChange={set('targetAmount')} required />
                  <Input label="Minimum contribution (BDT)" type="number" min="1" step="0.01" value={form.minContribution} onChange={set('minContribution')} required />
                  <Input label="Maximum contribution (BDT)" type="number" min="1" step="0.01" value={form.maxContribution} onChange={set('maxContribution')} />
                </div>
                <Textarea label="Use of funds" rows={4} value={form.useOfFunds} onChange={set('useOfFunds')} required />
                <Textarea label="Milestones" rows={3} value={form.milestones} onChange={set('milestones')} />
                <Textarea label="Risk disclosure" rows={4} value={form.riskDisclosure} onChange={set('riskDisclosure')} required />
                <Button type="submit" loading={busy}>Save changes</Button>
              </form>
            ) : (
              <div className="fb-prose mt-3 text-sm">
                <p className="font-semibold text-ink">{data.summary}</p>
                <p className="whitespace-pre-line">{data.description}</p>
                <h3 className="mt-4 text-sm font-semibold text-navy">Use of funds</h3>
                <p className="whitespace-pre-line text-muted">{data.useOfFunds}</p>
                {data.milestones && (
                  <>
                    <h3 className="mt-4 text-sm font-semibold text-navy">Milestones</h3>
                    <p className="whitespace-pre-line text-muted">{data.milestones}</p>
                  </>
                )}
                <h3 className="mt-4 text-sm font-semibold text-navy">Risk disclosure</h3>
                <p className="whitespace-pre-line text-muted">{data.riskDisclosure}</p>
                <p className="mt-3 text-xs text-muted">Content cannot be edited while the campaign is in review or live.</p>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-navy">Supporting documents</h2>
            <p className="mt-1 text-sm text-muted">At least one document is required before you can submit for review.</p>
            <ul className="mt-3 divide-y divide-line">
              {data.documents?.length ? (
                data.documents.map((doc) => (
                  <li key={doc.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div>
                      <p className="text-sm font-medium text-ink">{doc.title}</p>
                      <p className="text-xs text-muted">{doc.type.replaceAll('_', ' ')} · {formatDate(doc.sourceDate || doc.createdAt)}</p>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => documentService.download(doc)}>Download</Button>
                  </li>
                ))
              ) : (
                <li className="py-2 text-sm text-muted">No documents uploaded yet.</li>
              )}
            </ul>
            <form className="mt-4 space-y-3 border-t border-line pt-4" onSubmit={uploadDocument}>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input label="Document title" value={docForm.title} onChange={(e) => setDocForm((f) => ({ ...f, title: e.target.value }))} placeholder="Proposal document" />
                <Select label="Type" value={docForm.type} onChange={(e) => setDocForm((f) => ({ ...f, type: e.target.value }))}>
                  <option value="CAMPAIGN_PROPOSAL">Campaign proposal</option>
                  <option value="RISK_DISCLOSURE">Risk disclosure</option>
                  <option value="FINANCIAL_STATEMENT">Financial statement</option>
                  <option value="OTHER">Other</option>
                </Select>
                <Input label="Source date" type="date" value={docForm.sourceDate} onChange={(e) => setDocForm((f) => ({ ...f, sourceDate: e.target.value }))} />
                <Input label="File" type="file" accept=".pdf,.doc,.docx,.txt,.csv" onChange={(e) => setDocForm((f) => ({ ...f, file: e.target.files?.[0] || null }))} />
              </div>
              <Button type="submit" variant="secondary" loading={busy}>Upload document</Button>
            </form>
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-navy">Post an update</h2>
            <p className="mt-1 text-sm text-muted">Updates are visible on the public page. They can be posted after approval.</p>
            <form className="mt-3 space-y-3" onSubmit={postUpdate}>
              <Input label="Update title" required minLength={4} value={updateForm.title} onChange={(e) => setUpdateForm((f) => ({ ...f, title: e.target.value }))} />
              <Textarea label="Update text" required rows={4} minLength={10} value={updateForm.body} onChange={(e) => setUpdateForm((f) => ({ ...f, body: e.target.value }))} />
              <Button type="submit" variant="secondary" loading={busy}>Post update</Button>
            </form>
            {data.updates?.length > 0 && (
              <ul className="mt-4 space-y-3 border-t border-line pt-3">
                {data.updates.map((update) => (
                  <li key={update.id} className="border-l-2 border-teal/40 pl-3">
                    <p className="text-sm font-semibold text-ink">{update.title}</p>
                    <p className="text-xs text-muted">{formatDateTime(update.createdAt)}</p>
                    <p className="mt-1 whitespace-pre-line text-sm text-muted">{update.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="text-base font-semibold text-navy">Progress</h2>
            <div className="mt-3">
              <ProgressBar value={data.progressPercent} label={`${formatMoney(data.raisedAmount)} of ${formatMoney(data.targetAmount)}`} />
            </div>
            <dl className="mt-3">
              <InfoRow label="Contributions" value={data._count?.contributions ?? 0} />
              <InfoRow label="Remaining" value={formatMoney(data.remainingAmount)} />
              <InfoRow label="Deadline" value={formatDate(data.deadline)} />
              <InfoRow label="Days left" value={data.isExpired ? 'Deadline passed' : `${data.daysLeft} days`} />
              <InfoRow label="Submitted" value={formatDate(data.submittedAt)} />
              <InfoRow label="Last reviewed" value={formatDate(data.reviewedAt)} />
            </dl>
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-navy">Organizer verification</h2>
            <div className="mt-2">
              <Badge tone={data.organizer?.verificationStatus === 'VERIFIED' ? 'ok' : 'warn'}>
                {data.organizer?.verificationStatus || 'Unknown'}
              </Badge>
            </div>
            <p className="mt-2 text-xs text-muted">
              Verification is reviewed by administrators. Contact support if your details changed.
            </p>
            <Link to="/profile" className="mt-2 inline-block text-sm font-semibold text-brand hover:underline">
              Edit organizer profile
            </Link>
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-navy">Recent contributions</h2>
            {data.contributions?.length ? (
              <ul className="mt-2 divide-y divide-line">
                {data.contributions.slice(0, 8).map((contribution) => (
                  <li key={contribution.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                    <span className="text-muted">{contribution.investor?.name}</span>
                    <span className="font-medium text-ink">{formatMoney(contribution.amount)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">No contributions yet.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
