import { useCallback, useState } from 'react';
import { adminService } from '../../services/adminService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Select, Textarea } from '../../components/common/Input.jsx';
import { Loader, ErrorState, Alert, StatusBadge, EmptyState } from '../../components/common/index.js';
import { Modal } from '../../components/common/Modal.jsx';
import { formatDate, formatMoney, formatNumber } from '../../utils/format.js';

export default function AdminInvestments() {
  const [status, setStatus] = useState('PENDING');
  const [target, setTarget] = useState(null);
  const [decision, setDecision] = useState('APPROVED');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const load = useCallback(() => adminService.investments(status === 'ALL' ? {} : { status }), [status]);
  const requests = useFetch(load, [status]);

  const decide = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await adminService.decideInvestment(target.id, { status: decision, reviewNote: note.trim() || undefined });
      setNotice({ tone: 'teal', message: `Request ${decision.toLowerCase()}.` });
      setTarget(null);
      setNote('');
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
        eyebrow="Administration"
        title="Investment requests"
        description="Approve or reject simulated fund requests. Units are calculated on the server from the latest NAV when you approve."
      />
      {notice && <Alert tone={notice.tone} className="mb-4">{notice.message}</Alert>}

      <Card className="mb-4 p-4">
        <Select label="Status filter" value={status} onChange={(e) => setStatus(e.target.value)} className="max-w-xs">
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="ALL">All statuses</option>
        </Select>
      </Card>

      {requests.loading && <Loader label="Loading requests…" />}
      {requests.error && <ErrorState error={requests.error} onRetry={requests.reload} />}
      {!requests.loading && !requests.error && (requests.data?.length ? (
        <Card className="overflow-x-auto p-0">
          <table className="fb-table">
            <thead>
              <tr>
                <th scope="col">Investor</th>
                <th scope="col">Fund</th>
                <th scope="col">Amount</th>
                <th scope="col">Type</th>
                <th scope="col">Status</th>
                <th scope="col">Submitted</th>
                <th scope="col"><span className="sr-only">Decision</span></th>
              </tr>
            </thead>
            <tbody>
              {requests.data.map((request) => (
                <tr key={request.id}>
                  <td>
                    <p className="font-medium text-ink">{request.user?.name}</p>
                    <p className="text-xs text-muted">{request.user?.email}</p>
                  </td>
                  <td className="text-sm">{request.fund?.name}</td>
                  <td>{formatMoney(request.amount)}</td>
                  <td className="text-xs text-muted">{request.type === 'SIP' ? 'SIP' : 'Lump sum'}</td>
                  <td><StatusBadge status={request.status} /></td>
                  <td className="text-xs text-muted">{formatDate(request.createdAt)}</td>
                  <td>
                    {request.status === 'PENDING' ? (
                      <Button size="sm" variant="secondary" onClick={() => { setTarget(request); setDecision('APPROVED'); setNote(''); }}>
                        Decide
                      </Button>
                    ) : (
                      <span className="text-xs text-muted">
                        {request.units ? `${formatNumber(request.units, 4)} units` : request.reviewNote || '—'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <EmptyState title="No requests in this status" description="Change the status filter to see other requests." />
      ))}

      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="Decide investment request"
        description={target ? `${target.user?.name} · ${target.fund?.name} · ${formatMoney(target.amount)}` : ''}
        footer={
          <>
            <Button variant="secondary" onClick={() => setTarget(null)} disabled={busy}>Cancel</Button>
            <Button variant={decision === 'APPROVED' ? 'teal' : 'danger'} loading={busy} onClick={decide}>
              Confirm {decision.toLowerCase()}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select label="Decision" value={decision} onChange={(e) => setDecision(e.target.value)}>
            <option value="APPROVED">Approve</option>
            <option value="REJECTED">Reject</option>
          </Select>
          <Textarea label="Review note (optional)" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          <p className="rounded-xl bg-canvas p-3 text-xs text-muted">
            Approval converts the request amount to units using the latest stored NAV. Approval fails with a clear message
            when the fund has no NAV data.
          </p>
        </div>
      </Modal>
    </div>
  );
}
