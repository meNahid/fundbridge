import { useCallback, useState } from 'react';
import { portfolioService } from '../../services/portfolioService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Input, Textarea } from '../../components/common/Input.jsx';
import { Loader, ErrorState, EmptyState, Alert, StatusBadge } from '../../components/common/index.js';
import { formatDateTime } from '../../utils/format.js';

export default function Complaints() {
  const [form, setForm] = useState({ subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState(null);
  const load = useCallback(() => portfolioService.complaints(), []);
  const complaints = useFetch(load);

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setNotice(null);
    try {
      await portfolioService.createComplaint(form);
      setForm({ subject: '', message: '' });
      setNotice({ tone: 'teal', message: 'Complaint submitted. An administrator will review it.' });
      await complaints.reload();
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Support"
        title="Complaints"
        description="Report a problem with the platform. Do not include passwords or sensitive personal data."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Card>
          <h2 className="text-base font-semibold text-navy">Submit a complaint</h2>
          {notice && <Alert tone={notice.tone} className="mt-3">{notice.message}</Alert>}
          <form className="mt-4 space-y-4" onSubmit={submit}>
            <Input
              label="Subject"
              required
              minLength={5}
              maxLength={190}
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
            />
            <Textarea
              label="Describe the issue"
              required
              minLength={20}
              rows={6}
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              hint="At least 20 characters."
            />
            <Button type="submit" loading={submitting}>Submit complaint</Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-navy">Your complaints</h2>
          {complaints.loading && <Loader label="Loading complaints…" />}
          {complaints.error && <ErrorState error={complaints.error} onRetry={complaints.reload} />}
          {!complaints.loading && !complaints.error && (complaints.data?.length ? (
            <ul className="mt-3 divide-y divide-line">
              {complaints.data.map((complaint) => (
                <li key={complaint.id} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-ink">{complaint.subject}</p>
                    <StatusBadge status={complaint.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted">{formatDateTime(complaint.createdAt)}</p>
                  <p className="mt-1 text-sm text-muted">{complaint.message}</p>
                  {complaint.resolution && (
                    <p className="mt-2 rounded-lg bg-canvas px-3 py-2 text-sm text-ink">
                      <span className="font-semibold">Admin reply: </span>
                      {complaint.resolution}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState className="mt-3" title="No complaints" description="You have not submitted any complaints." />
          ))}
        </Card>
      </div>
    </div>
  );
}
