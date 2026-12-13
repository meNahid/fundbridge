import { useCallback, useEffect, useState } from 'react';
import { adminService } from '../../services/adminService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Input } from '../../components/common/Input.jsx';
import { Loader, ErrorState, Badge, EmptyState } from '../../components/common/index.js';
import { Pagination } from '../../components/common/Misc.jsx';
import { formatDateTime } from '../../utils/format.js';

export default function AdminAuditLogs() {
  const [actionInput, setActionInput] = useState('');
  const [params, setParams] = useState({ action: '', page: 1 });

  useEffect(() => {
    const timeout = setTimeout(() => setParams({ action: actionInput.trim(), page: 1 }), 350);
    return () => clearTimeout(timeout);
  }, [actionInput]);

  const load = useCallback(() => adminService.auditLogs({ ...params, limit: 25 }), [params]);
  const logs = useFetch(load, [params]);

  return (
    <div>
      <PageHeader
        eyebrow="Administration"
        title="Audit logs"
        description="Privileged actions are recorded with the actor, target, outcome and time. Passwords and tokens are never logged."
      />

      <Card className="mb-4 p-4">
        <Input
          aria-label="Filter audit logs by action"
          placeholder="Filter by action, e.g. CAMPAIGN_REVIEW"
          value={actionInput}
          onChange={(e) => setActionInput(e.target.value)}
          className="max-w-md"
        />
      </Card>

      {logs.loading && <Loader label="Loading audit logs…" />}
      {logs.error && <ErrorState error={logs.error} onRetry={logs.reload} />}
      {!logs.loading && !logs.error && logs.data && (logs.data.items.length ? (
        <>
          <Card className="overflow-x-auto p-0">
            <table className="fb-table">
              <thead>
                <tr>
                  <th scope="col">Time</th>
                  <th scope="col">Actor</th>
                  <th scope="col">Action</th>
                  <th scope="col">Target</th>
                  <th scope="col">Outcome</th>
                  <th scope="col">Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.data.items.map((log) => (
                  <tr key={log.id}>
                    <td className="whitespace-nowrap text-xs text-muted">{formatDateTime(log.createdAt)}</td>
                    <td className="text-sm">
                      {log.actor ? (
                        <>
                          {log.actor.name}
                          <span className="block text-xs text-muted">{log.actor.role.replaceAll('_', ' ')}</span>
                        </>
                      ) : (
                        <span className="text-muted">System</span>
                      )}
                    </td>
                    <td><Badge tone="brand">{log.action}</Badge></td>
                    <td className="text-xs text-muted">{log.targetType}{log.targetId ? ` #${log.targetId}` : ''}</td>
                    <td><Badge tone={log.outcome === 'SUCCESS' ? 'ok' : 'danger'}>{log.outcome}</Badge></td>
                    <td className="max-w-[240px] truncate text-xs text-muted">
                      {log.metadata ? JSON.stringify(log.metadata) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pagination meta={logs.data.meta} onPage={(page) => setParams((p) => ({ ...p, page }))} />
        </>
      ) : (
        <EmptyState title="No audit events" description="Audit events appear after users and administrators perform actions." />
      ))}
    </div>
  );
}
