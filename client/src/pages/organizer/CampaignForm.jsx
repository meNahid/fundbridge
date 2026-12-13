import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { campaignService } from '../../services/campaignService.js';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Input, Select, Textarea } from '../../components/common/Input.jsx';
import { Alert } from '../../components/common/Feedback.jsx';

const CATEGORIES = ['SME', 'Agriculture', 'Renewable Energy', 'Clean Energy', 'Education', 'Health', 'Technology', 'Other'];

const initial = {
  title: '',
  summary: '',
  description: '',
  category: 'Agriculture',
  targetAmount: '',
  minContribution: '500',
  maxContribution: '',
  deadline: '',
  useOfFunds: '',
  milestones: '',
  riskDisclosure: '',
};

export default function CampaignForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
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
    try {
      const campaign = await campaignService.create(payload);
      navigate(`/organizer/campaigns/${campaign.id}`, { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Organizer workspace"
        title="New campaign draft"
        description="A draft is private. After you attach at least one supporting document, submit it for administrator review."
      />
      {error && (
        <Alert tone="danger" className="mb-4">
          {error.message}
          {error.errors?.length > 0 && (
            <ul className="mt-1 list-inside list-disc text-xs">
              {error.errors.map((e) => (
                <li key={`${e.field}-${e.message}`}>{e.field ? `${e.field}: ` : ''}{e.message}</li>
              ))}
            </ul>
          )}
        </Alert>
      )}

      <Card>
        <form className="space-y-5" onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Campaign title" required minLength={6} maxLength={190} value={form.title} onChange={set('title')} className="sm:col-span-2" />
            <Textarea
              label="Short summary"
              required
              rows={3}
              minLength={20}
              maxLength={400}
              value={form.summary}
              onChange={set('summary')}
              hint="Shown on campaign cards."
              className="sm:col-span-2"
            />
            <Textarea
              label="Full description"
              required
              rows={7}
              minLength={50}
              value={form.description}
              onChange={set('description')}
              hint="Explain the project, the team and the plan. At least 50 characters."
              className="sm:col-span-2"
            />
            <Select label="Category" value={form.category} onChange={set('category')}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </Select>
            <Input label="Deadline" type="date" required value={form.deadline} onChange={set('deadline')} hint="Must be a future date." />
            <Input label="Target amount (BDT)" type="number" min="1" step="0.01" required value={form.targetAmount} onChange={set('targetAmount')} />
            <Input label="Minimum contribution (BDT)" type="number" min="1" step="0.01" required value={form.minContribution} onChange={set('minContribution')} />
            <Input
              label="Maximum per contribution (BDT)"
              type="number"
              min="1"
              step="0.01"
              value={form.maxContribution}
              onChange={set('maxContribution')}
              hint="Optional. Leave blank for no limit."
            />
            <Textarea
              label="Use of funds"
              required
              rows={4}
              minLength={20}
              value={form.useOfFunds}
              onChange={set('useOfFunds')}
              hint="Give a clear budget breakdown."
              className="sm:col-span-2"
            />
            <Textarea label="Milestones" rows={4} value={form.milestones} onChange={set('milestones')} hint="Optional timeline." className="sm:col-span-2" />
            <Textarea
              label="Risk disclosure"
              required
              rows={5}
              minLength={30}
              value={form.riskDisclosure}
              onChange={set('riskDisclosure')}
              hint="Explain the main risks. At least 30 characters."
              className="sm:col-span-2"
            />
          </div>

          <div className="rounded-xl bg-canvas p-3 text-xs text-muted">
            All contributions in FundBridge are simulated. Do not describe guaranteed returns. Administrators can reject a
            campaign that lacks a clear risk disclosure.
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" loading={busy}>Save draft</Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/organizer/campaigns')} disabled={busy}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
