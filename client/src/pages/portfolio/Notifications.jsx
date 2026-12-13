import { useCallback } from 'react';
import { portfolioService } from '../../services/portfolioService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Loader, ErrorState, EmptyState, Badge } from '../../components/common/index.js';
import { formatDateTime } from '../../utils/format.js';

export default function Notifications() {
  const load = useCallback(() => portfolioService.notifications(), []);
  const notifications = useFetch(load);

  const markRead = async (id) => {
    await portfolioService.markNotificationRead(id);
    await notifications.reload();
  };

  const markAll = async () => {
    await portfolioService.markAllNotificationsRead();
    await notifications.reload();
  };

  return (
    <div>
      <PageHeader
        eyebrow="Workspace"
        title="Notifications"
        description="Campaign decisions, investment request updates and complaint replies."
        actions={<Button variant="secondary" onClick={markAll} disabled={!notifications.data?.unread}>Mark all as read</Button>}
      />

      {notifications.loading && <Loader label="Loading notifications…" />}
      {notifications.error && <ErrorState error={notifications.error} onRetry={notifications.reload} />}
      {!notifications.loading && !notifications.error && (notifications.data?.items?.length ? (
        <Card className="p-0">
          <ul className="divide-y divide-line">
            {notifications.data.items.map((item) => (
              <li key={item.id} className={`flex flex-wrap items-start justify-between gap-3 p-4 ${item.isRead ? '' : 'bg-brand-light/40'}`}>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                    {item.title}
                    {!item.isRead && <Badge tone="brand">New</Badge>}
                  </p>
                  <p className="mt-1 text-sm text-muted">{item.body}</p>
                  <p className="mt-1 text-xs text-muted">{formatDateTime(item.createdAt)}</p>
                </div>
                <div className="flex gap-2">
                  {item.link && (
                    <a href={item.link} className="text-sm font-semibold text-brand hover:underline">Open</a>
                  )}
                  {!item.isRead && (
                    <Button size="sm" variant="ghost" onClick={() => markRead(item.id)}>Mark read</Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <EmptyState title="No notifications" description="You will see campaign reviews and request decisions here." />
      ))}
    </div>
  );
}
