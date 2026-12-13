import { useCallback, useState } from 'react';
import { adminService } from '../../services/adminService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Input } from '../../components/common/Input.jsx';
import { Loader, ErrorState, Alert, Badge, EmptyState, StatusBadge } from '../../components/common/index.js';
import { formatDate } from '../../utils/format.js';

export default function AdminOrganizers() {
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState(null);
  const [notes, setNotes] = useState({});
  const load = useCallback(() => adminService.organizers(), []);
  const organizers = useFetch(load);

  const verify = async (organizer, verificationStatus) => {
    setBusyId(organizer.id);
    setNotice(null);
    try {
      await adminService.verifyOrganizer(organizer.id, {
        verificationStatus,
        note: notes[organizer.id] || undefined,
      });
      setNotice({ tone: 'teal', message: `Organizer marked ${verificationStatus.toLowerCase()}.` });
      await organizers.reload();
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Administration"
        title="Organizer verification"
        description="Review organizer profiles. Verification confirms identity and organization details only. It is not a financial guarantee."
      />
      {notice && <Alert tone={notice.tone} className="mb-4">{notice.message}</Alert>}

      {organizers.loading && <Loader label="Loading organizers…" />}
      {organizers.error && <ErrorState error={organizers.error} onRetry={organizers.reload} />}
      {!organizers.loading && !organizers.error && (organizers.data?.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {organizers.data.map((organizer) => (
            <Card key={organizer.id}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-base font-semibold text-navy">{organizer.organizationName}</p>
                  <p className="text-xs text-muted">{organizer.user?.name} · {organizer.user?.email}</p>
                </div>
                <Badge tone={organizer.verificationStatus === 'VERIFIED' ? 'ok' : organizer.verificationStatus === 'REJECTED' ? 'danger' : 'warn'}>
                  {organizer.verificationStatus}
                </Badge>
              </div>
              {organizer.description && <p className="mt-2 text-sm text-muted">{organizer.description}</p>}
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted">
                <span>Campaigns: {organizer._count?.campaigns ?? 0}</span>
                <span>Joined: {formatDate(organizer.createdAt)}</span>
                <span>Account: <StatusBadge status={organizer.user?.status} /></span>
              </div>
              <div className="mt-3">
                <Input
                  aria-label={`Verification note for ${organizer.organizationName}`}
                  placeholder="Optional note to the organizer"
                  value={notes[organizer.id] || ''}
                  onChange={(e) => setNotes((n) => ({ ...n, [organizer.id]: e.target.value }))}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" loading={busyId === organizer.id} onClick={() => verify(organizer, 'VERIFIED')}>
                  Verify
                </Button>
                <Button size="sm" variant="secondary" loading={busyId === organizer.id} onClick={() => verify(organizer, 'PENDING')}>
                  Set pending
                </Button>
                <Button size="sm" variant="danger" loading={busyId === organizer.id} onClick={() => verify(organizer, 'REJECTED')}>
                  Reject
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title="No organizer profiles" description="Organizer profiles appear after a user registers as an organizer." />
      ))}
    </div>
  );
}
