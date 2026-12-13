import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fundService } from '../../services/fundService.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Input, Select, Textarea } from '../../components/common/Input.jsx';
import { Loader, ErrorState, Alert, EmptyState, StatusBadge } from '../../components/common/index.js';
import { ChartCard, NavLineChart } from '../../components/charts/ChartCard.jsx';
import { formatDate, formatMoney, todayInput } from '../../utils/format.js';

const EMPTY_FUND = {
  code: '',
  name: '',
  amcId: '',
  category: 'Equity',
  fundType: 'OPEN_END',
  riskLevel: 'MODERATE',
  minInvestment: '5000',
  expenseRatio: '',
  aum: '',
  objective: '',
  status: 'ACTIVE',
};

function numberOrNull(value) {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function FundForm({ initial, isAdmin, amcs, onSubmit, submitLabel, busy }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState(null);

  useEffect(() => setForm(initial), [initial]);

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    const payload = {
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      category: form.category.trim(),
      fundType: form.fundType,
      riskLevel: form.riskLevel,
      minInvestment: Number(form.minInvestment),
      objective: form.objective.trim(),
    };
    if (form.expenseRatio !== '') payload.expenseRatio = Number(form.expenseRatio);
    if (form.aum !== '') payload.aum = Number(form.aum);
    if (form.status) payload.status = form.status;
    if (isAdmin && form.amcId) payload.amcId = Number(form.amcId);
    if (!isAdmin && !form.amcId) delete payload.amcId;
    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err);
    }
  };

  return (
    <form className="space-y-4" onSubmit={submit}>
      {error && <Alert tone="danger">{error.message}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Fund code" required value={form.code} onChange={set('code')} hint="Letters, digits, _ or -" />
        <Input label="Fund name" required value={form.name} onChange={set('name')} />
        {isAdmin && (
          <Select label="Asset management company" required value={form.amcId} onChange={set('amcId')}>
            <option value="">Select an AMC</option>
            {amcs.map((amc) => (
              <option key={amc.id} value={amc.id}>{amc.name}</option>
            ))}
          </Select>
        )}
        <Input label="Category" required value={form.category} onChange={set('category')} />
        <Select label="Fund type" value={form.fundType} onChange={set('fundType')}>
          <option value="OPEN_END">Open end</option>
          <option value="CLOSED_END">Closed end</option>
        </Select>
        <Select label="Risk level" value={form.riskLevel} onChange={set('riskLevel')}>
          <option value="LOW">Low</option>
          <option value="MODERATE">Moderate</option>
          <option value="HIGH">High</option>
          <option value="VERY_HIGH">Very high</option>
        </Select>
        <Input label="Minimum investment (BDT)" type="number" min="1" step="0.01" required value={form.minInvestment} onChange={set('minInvestment')} />
        <Input label="Expense ratio (%)" type="number" min="0" step="0.01" value={form.expenseRatio} onChange={set('expenseRatio')} />
        <Input label="AUM (BDT)" type="number" min="0" step="0.01" value={form.aum} onChange={set('aum')} />
        <Select label="Status" value={form.status} onChange={set('status')}>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="CLOSED">Closed</option>
        </Select>
      </div>
      <Textarea label="Objective" required rows={4} value={form.objective} onChange={set('objective')} hint="At least 20 characters." />
      <Button type="submit" loading={busy}>{submitLabel}</Button>
    </form>
  );
}

function NavAndDocuments({ fund, reload }) {
  const [navForm, setNavForm] = useState({ navDate: todayInput(), nav: '' });
  const [docForm, setDocForm] = useState({ title: '', type: 'FACT_SHEET', sourceDate: todayInput(), file: null });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const loadNav = useCallback(() => fundService.nav(fund.id, '1Y'), [fund.id]);
  const nav = useFetch(loadNav, [fund.id]);

  const points = useMemo(
    () => (nav.data?.points || []).map((p) => ({ date: new Date(p.date).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }), nav: Number(p.nav) })),
    [nav.data],
  );

  const addNav = async (event) => {
    event.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      await fundService.addNav(fund.id, { navDate: navForm.navDate, nav: Number(navForm.nav) });
      setNavForm({ navDate: todayInput(), nav: '' });
      setNotice({ tone: 'teal', message: 'NAV point saved.' });
      await nav.reload();
      reload?.();
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setBusy(false);
    }
  };

  const addDoc = async (event) => {
    event.preventDefault();
    if (!docForm.file) {
      setNotice({ tone: 'danger', message: 'Choose a file to upload.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const data = new FormData();
      data.append('file', docForm.file);
      data.append('title', docForm.title || docForm.file.name);
      data.append('type', docForm.type);
      if (docForm.sourceDate) data.append('sourceDate', docForm.sourceDate);
      await fundService.uploadDocument(fund.id, data);
      setDocForm({ title: '', type: 'FACT_SHEET', sourceDate: todayInput(), file: null });
      setNotice({ tone: 'teal', message: 'Document uploaded.' });
      reload?.();
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-2">
      <ChartCard title="NAV history" description="Stored NAV points for the last year.">
        {nav.loading ? <Loader /> : nav.error ? <ErrorState error={nav.error} onRetry={nav.reload} /> : <NavLineChart data={points} />}
        <form className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end" onSubmit={addNav}>
          <Input label="NAV date" type="date" required max={todayInput()} value={navForm.navDate} onChange={(e) => setNavForm((f) => ({ ...f, navDate: e.target.value }))} />
          <Input label="NAV value" type="number" min="0.0001" step="0.0001" required value={navForm.nav} onChange={(e) => setNavForm((f) => ({ ...f, nav: e.target.value }))} />
          <Button type="submit" loading={busy}>Add NAV</Button>
        </form>
      </ChartCard>

      <Card>
        <h3 className="text-base font-semibold text-navy">Upload fund document</h3>
        <p className="mt-1 text-sm text-muted">PDF, DOC/DOCX, TXT or CSV up to 5 MB. Uploaded text files can be used by the assistant as a source.</p>
        <form className="mt-4 space-y-3" onSubmit={addDoc}>
          <Input label="Document title" value={docForm.title} onChange={(e) => setDocForm((f) => ({ ...f, title: e.target.value }))} placeholder="Fact sheet 2026" />
          <Select label="Document type" value={docForm.type} onChange={(e) => setDocForm((f) => ({ ...f, type: e.target.value }))}>
            <option value="PROSPECTUS">Prospectus</option>
            <option value="FACT_SHEET">Fact sheet</option>
            <option value="ANNUAL_REPORT">Annual report</option>
            <option value="NAV_REPORT">NAV report</option>
            <option value="OTHER">Other</option>
          </Select>
          <Input label="Source date" type="date" value={docForm.sourceDate} onChange={(e) => setDocForm((f) => ({ ...f, sourceDate: e.target.value }))} />
          <Input label="File" type="file" accept=".pdf,.doc,.docx,.txt,.csv" onChange={(e) => setDocForm((f) => ({ ...f, file: e.target.files?.[0] || null }))} />
          <Button type="submit" loading={busy}>Upload document</Button>
        </form>
        {notice && <Alert tone={notice.tone} className="mt-3">{notice.message}</Alert>}
        <div className="mt-4 border-t border-line pt-3">
          <p className="text-sm font-semibold text-navy">Attached documents</p>
          {fund.documents?.length ? (
            <ul className="mt-2 space-y-1 text-sm text-muted">
              {fund.documents.map((doc) => (
                <li key={doc.id}>{doc.title} · {doc.type.replaceAll('_', ' ')} · {formatDate(doc.sourceDate || doc.createdAt)}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-muted">No documents attached yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
}

export default function FundManage() {
  const { id } = useParams();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const loadList = useCallback(() => fundService.list({ includeInactive: true, limit: 60, sort: 'name' }), []);
  const list = useFetch(loadList, [], { immediate: !id });
  const loadDetail = useCallback(() => (id ? fundService.detail(id) : Promise.resolve(null)), [id]);
  const detail = useFetch(loadDetail, [id], { immediate: Boolean(id) });
  const options = useFetch(useCallback(() => fundService.filters(), []));

  const create = async (payload) => {
    setBusy(true);
    try {
      await fundService.create(payload);
      setNotice({ tone: 'teal', message: 'Fund created successfully.' });
      setCreateOpen(false);
      await list.reload();
    } finally {
      setBusy(false);
    }
  };

  const update = async (payload) => {
    setBusy(true);
    try {
      await fundService.update(id, payload);
      setNotice({ tone: 'teal', message: 'Fund updated successfully.' });
      await detail.reload();
    } finally {
      setBusy(false);
    }
  };

  if (id) {
    if (detail.loading) return <Loader label="Loading fund…" />;
    if (detail.error) return <ErrorState error={detail.error} onRetry={detail.reload} />;
    const fund = detail.data;
    if (!fund) return null;
    const initial = {
      code: fund.code,
      name: fund.name,
      amcId: String(fund.amcId),
      category: fund.category,
      fundType: fund.fundType,
      riskLevel: fund.riskLevel,
      minInvestment: String(fund.minInvestment),
      expenseRatio: fund.expenseRatio === null ? '' : String(fund.expenseRatio),
      aum: fund.aum === null ? '' : String(fund.aum),
      objective: fund.objective,
      status: fund.status,
    };
    return (
      <div>
        <PageHeader
          eyebrow="Fund maintenance"
          title={fund.name}
          description={`${fund.code} · ${fund.amc?.name} · Last updated ${formatDate(fund.disclosureDate)}`}
          actions={
            <>
              <StatusBadge status={fund.status} />
              <Link to="/manage/funds" className="text-sm font-semibold text-brand hover:underline">All funds</Link>
            </>
          }
        />
        {notice && <Alert tone={notice.tone} className="mb-4">{notice.message}</Alert>}
        <Card>
          <h2 className="mb-4 text-base font-semibold text-navy">Fund information</h2>
          <FundForm initial={initial} isAdmin={isAdmin} amcs={options.data?.amcs || []} onSubmit={update} submitLabel="Save changes" busy={busy} />
        </Card>
        <NavAndDocuments fund={fund} reload={detail.reload} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Fund maintenance"
        title={isAdmin ? 'Fund management' : 'My funds'}
        description={isAdmin ? 'Create and maintain funds for all asset management companies.' : 'Funds of your asset management company. You can add NAV points and documents.'}
        actions={<Button onClick={() => setCreateOpen((v) => !v)}>{createOpen ? 'Close form' : 'New fund'}</Button>}
      />
      {notice && <Alert tone={notice.tone} className="mb-4">{notice.message}</Alert>}

      {createOpen && (
        <Card className="mb-6">
          <h2 className="mb-4 text-base font-semibold text-navy">Create a fund</h2>
          <FundForm
            initial={{ ...EMPTY_FUND, amcId: isAdmin ? '' : String(options.data?.amcs?.[0]?.id || '') }}
            isAdmin={isAdmin}
            amcs={options.data?.amcs || []}
            onSubmit={create}
            submitLabel="Create fund"
            busy={busy}
          />
        </Card>
      )}

      {list.loading && <Loader label="Loading funds…" />}
      {list.error && <ErrorState error={list.error} onRetry={list.reload} />}
      {!list.loading && !list.error && (list.data?.items?.length ? (
        <Card className="overflow-x-auto p-0">
          <table className="fb-table">
            <thead>
              <tr>
                <th scope="col">Fund</th>
                <th scope="col">Category</th>
                <th scope="col">Status</th>
                <th scope="col">Latest NAV</th>
                <th scope="col">Min. investment</th>
                <th scope="col">Updated</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {list.data.items.map((fund) => (
                <tr key={fund.id}>
                  <td>
                    <Link to={`/manage/funds/${fund.id}`} className="font-semibold text-brand hover:underline">{fund.name}</Link>
                    <span className="block text-xs text-muted">{fund.code} · {fund.amc?.name}</span>
                  </td>
                  <td>{fund.category}</td>
                  <td><StatusBadge status={fund.status} /></td>
                  <td>{fund.latestNav ? Number(fund.latestNav.nav).toFixed(4) : '—'}</td>
                  <td>{formatMoney(fund.minInvestment, { compact: true })}</td>
                  <td className="text-xs text-muted">{formatDate(fund.disclosureDate)}</td>
                  <td>
                    <Link to={`/manage/funds/${fund.id}`} className="text-sm font-semibold text-brand hover:underline">Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <EmptyState title="No funds in your scope yet" description="Create a fund or ask an administrator to assign one to your company." />
      ))}
    </div>
  );
}
