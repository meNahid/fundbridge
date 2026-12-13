import { useCallback, useEffect, useState } from 'react';
import { adminService } from '../../services/adminService.js';
import { fundService } from '../../services/fundService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Input, Select } from '../../components/common/Input.jsx';
import { Loader, ErrorState, Alert, StatusBadge, Badge } from '../../components/common/index.js';
import { Pagination } from '../../components/common/Misc.jsx';
import { formatDate } from '../../utils/format.js';

const ROLES = ['INVESTOR', 'ORGANIZER', 'FUND_MANAGER', 'ADMIN'];

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [params, setParams] = useState({ search: '', role: 'ALL', status: 'ALL', page: 1 });
  const [searchInput, setSearchInput] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState(null);
  const [amcChoices, setAmcChoices] = useState({});

  const load = useCallback(() => adminService.users({ ...params, limit: 15 }), [params]);
  const users = useFetch(load, [params]);
  const options = useFetch(useCallback(() => fundService.filters(), []));

  const assignAmc = async (user) => {
    const amcId = Number(amcChoices[user.id]);
    if (!amcId) {
      setNotice({ tone: 'danger', message: 'Select an asset management company first.' });
      return;
    }
    setBusyId(user.id);
    setNotice(null);
    try {
      await adminService.assignFundManager(user.id, { amcId });
      setNotice({ tone: 'teal', message: `Fund manager assignment saved for ${user.name}.` });
      await users.reload();
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setBusyId(null);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => setParams((p) => ({ ...p, search: searchInput, page: 1 })), 350);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  const changeRole = async (user, role) => {
    setBusyId(user.id);
    setNotice(null);
    try {
      await adminService.changeRole(user.id, role);
      setNotice({ tone: 'teal', message: `Role updated for ${user.name}.` });
      await users.reload();
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setBusyId(null);
    }
  };

  const toggleStatus = async (user) => {
    setBusyId(user.id);
    setNotice(null);
    try {
      const next = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
      await adminService.changeStatus(user.id, next);
      setNotice({ tone: 'teal', message: `${user.name} is now ${next.toLowerCase()}.` });
      await users.reload();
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
        title="Users and roles"
        description="Change roles and suspend accounts. Every change is written to the audit log."
      />
      {notice && <Alert tone={notice.tone} className="mb-4">{notice.message}</Alert>}

      <Card className="mb-4 grid gap-3 p-4 sm:grid-cols-3">
        <Input aria-label="Search users" placeholder="Search by name or email" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
        <Select aria-label="Filter by role" value={params.role} onChange={(e) => setParams((p) => ({ ...p, role: e.target.value, page: 1 }))}>
          <option value="ALL">All roles</option>
          {ROLES.map((role) => (
            <option key={role} value={role}>{role.replaceAll('_', ' ')}</option>
          ))}
        </Select>
        <Select aria-label="Filter by status" value={params.status} onChange={(e) => setParams((p) => ({ ...p, status: e.target.value, page: 1 }))}>
          <option value="ALL">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
        </Select>
      </Card>

      {users.loading && <Loader label="Loading users…" />}
      {users.error && <ErrorState error={users.error} onRetry={users.reload} />}
      {!users.loading && !users.error && users.data && (
        <>
          <Card className="overflow-x-auto p-0">
            <table className="fb-table">
              <thead>
                <tr>
                  <th scope="col">User</th>
                  <th scope="col">Role</th>
                  <th scope="col">Status</th>
                  <th scope="col">Joined</th>
                  <th scope="col">Change role</th>
                  <th scope="col"><span className="sr-only">Account actions</span></th>
                </tr>
              </thead>
              <tbody>
                {users.data.items.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <p className="font-medium text-ink">{user.name}{user.id === me.id && <span className="ml-1 text-xs text-muted">(you)</span>}</p>
                      <p className="text-xs text-muted">{user.email}</p>
                      {user.organizerProfile && <Badge tone="neutral" className="mt-1">{user.organizerProfile.organizationName}</Badge>}
                      {user.fundManagerProfile && (
                        <Badge tone="teal" className="mt-1">AMC: {user.fundManagerProfile.amc?.name}</Badge>
                      )}
                      {user.role === 'FUND_MANAGER' && (
                        <div className="mt-2 flex flex-wrap items-center gap-1">
                          <Select
                            aria-label={`Assign AMC for ${user.name}`}
                            value={amcChoices[user.id] || ''}
                            onChange={(e) => setAmcChoices((c) => ({ ...c, [user.id]: e.target.value }))}
                            className="min-w-[140px]"
                          >
                            <option value="">Assign AMC…</option>
                            {(options.data?.amcs || []).map((amc) => (
                              <option key={amc.id} value={amc.id}>{amc.name}</option>
                            ))}
                          </Select>
                          <Button size="sm" variant="ghost" loading={busyId === user.id} onClick={() => assignAmc(user)}>
                            Save AMC
                          </Button>
                        </div>
                      )}
                    </td>
                    <td><Badge tone="brand">{user.role.replaceAll('_', ' ')}</Badge></td>
                    <td><StatusBadge status={user.status} /></td>
                    <td className="text-xs text-muted">{formatDate(user.createdAt)}</td>
                    <td>
                      <Select
                        aria-label={`Role for ${user.name}`}
                        value={user.role}
                        disabled={user.id === me.id || busyId === user.id}
                        onChange={(e) => changeRole(user, e.target.value)}
                        className="min-w-[150px]"
                      >
                        {ROLES.map((role) => (
                          <option key={role} value={role}>{role.replaceAll('_', ' ')}</option>
                        ))}
                      </Select>
                    </td>
                    <td>
                      <Button
                        size="sm"
                        variant={user.status === 'ACTIVE' ? 'secondary' : 'teal'}
                        disabled={user.id === me.id || user.role === 'ADMIN'}
                        loading={busyId === user.id}
                        onClick={() => toggleStatus(user)}
                      >
                        {user.status === 'ACTIVE' ? 'Suspend' : 'Reactivate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pagination meta={users.data.meta} onPage={(page) => setParams((p) => ({ ...p, page }))} />
          <p className="mt-3 text-xs text-muted">
            Administrator accounts cannot be suspended from this screen, and you cannot change your own role.
          </p>
        </>
      )}
    </div>
  );
}
