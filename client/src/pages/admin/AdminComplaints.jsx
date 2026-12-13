import { useCallback, useState } from 'react';
import { adminService } from '../../services/adminService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Select, Textarea } from '../../components/common/Input.jsx';
import { Loader, ErrorState, Alert, StatusBadge, EmptyState } from '../../components/common/index.js';
import { Modal } from '../../components/common/Modal.jsx';
import { formatDateTime } from '../../utils/format.js';

export default function AdminComplaints() {
  const [status, setStatus] = useState('ALL');
  const [target, setTarget] = useState(null);
  const [form, setForm] = useState({ status: 'RESOLVED', resolution: '' });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const load = useCallback(() => adminService.complaints(status === 'ALL' ? {} : { status }), [status]);
  const complaints = useFetch(load, [status]);

  const resolve = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await adminService.resolveComplaint(target.id, form);
      setNotice({ tone: 'teal', message: 'Complaint updated and the user was notified.' });
      setTarget(null);
      await complaints.reload();
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Administration"
        title="Complaints"
        description="Review user complaints and record a resolution. Users see your reply and a notification."
      />
      {notice && <Alert tone={notice.tone} className="mb-4">{notice.message}</Alert>}

      <Card className="mb-4 p-4">
        <Select label="Status filter" value={status} onChange={(e) => setStatus(e.target.value)} className="max-w-xs">
          <option value="ALL">All</option>
          <option value="OPEN">Open</option>
          <option value="IN_REVIEW">In review</option>
          <option value="RESOLVED">Resolved</option>
          <option value="REJECTED">Rejected</option>
        </Select>
      </Card>

      {complaints.loading && <Loader label="Loading complaints…" />}
      {complaints.error && <ErrorState error={complaints.error} onRetry={complaints.reload} />}
      {!complaints.loading && !complaints.error && (complaints.data?.length ? (
        <div className="space-y-3">
          {complaints.data.map((complaint) => (
            <Card key={complaint.id}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-ink">{complaint.subject}</p>
                  <p className="text-xs text-muted">{complaint.user?.name} ({complaint.user?.email}) · {formatDateTime(complaint.createdAt)}</p>
                </div>
                <StatusBadge status={complaint.status} />
              </div>
              <p className="mt-2 text-sm text-muted">{complaint.message}</p>
              {complaint.resolution && (
                <p className="mt-2 rounded-lg bg-canvas px-3 py-2 text-sm text-ink">
                  <span className="font-semibold">Resolution: </span>
                  {complaint.resolution}
                </p>
              )}
              {!['RESOLVED', 'REJECTED'].includes(complaint.status) && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="mt-3"
                  onClick={() => {
                    setTarget(complaint);
                    setForm({ status: 'RESOLVED', resolution: '' });
                  }}
                >
                  Update complaint
                </Button>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title="No complaints" description="No complaints match this filter." />
      ))}

      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="Update complaint"
        description={target ? target.subject : ''}
        footer={
          <>
            <Button variant="secondary" onClick={() => setTarget(null)} disabled={busy}>Cancel</Button>
            <Button loading={busy} onClick={resolve}>Save update</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select label="Status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
            <option value="IN_REVIEW">In review</option>
            <option value="RESOLVED">Resolved</option>
            <option value="REJECTED">Rejected</option>
          </Select>
          <Textarea
            label="Resolution note"
            rows={4}
            value={form.resolution}
            onChange={(e) => setForm((f) => ({ ...f, resolution: e.target.value }))}
            hint="The user receives this text as a notification."
          />
        </div>
      </Modal>
    </div>
  );
}
