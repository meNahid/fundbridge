import { useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Input, Select, Textarea } from '../../components/common/Input.jsx';
import { Alert, Badge, StatusBadge } from '../../components/common/index.js';
import { formatDate } from '../../utils/format.js';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const inv = user?.investorProfile || {};
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    locale: user?.locale || 'en',
    occupation: inv.occupation || '',
    address: inv.address || '',
    riskLevel: inv.riskLevel || '',
    organizationName: user?.organizerProfile?.organizationName || '',
    organizationDescription: user?.organizerProfile?.description || '',
  });
  const [kycForm, setKycForm] = useState({
    nidNumber: inv.nidNumber || '',
    nomineeName: inv.nomineeName || '',
    nomineeRelation: inv.nomineeRelation || '',
    bankName: inv.bankName || '',
    bankAccountLast4: inv.bankAccountLast4 || '',
    boAccountNumber: inv.boAccountNumber || '',
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [kycBusy, setKycBusy] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));
  const setKyc = (key) => (event) => setKycForm((f) => ({ ...f, [key]: event.target.value }));

  const saveProfile = async (event) => {
    event.preventDefault();
    setBusy(true);
    setNotice(null);
    const payload = { name: form.name.trim(), phone: form.phone.trim() || null, locale: form.locale };
    if (user.role === 'INVESTOR') {
      payload.investor = {
        occupation: form.occupation.trim() || null,
        address: form.address.trim() || null,
        riskLevel: form.riskLevel || null,
      };
    }
    if (user.role === 'ORGANIZER') {
      payload.organizer = {
        organizationName: form.organizationName.trim(),
        description: form.organizationDescription.trim() || null,
      };
    }
    try {
      await updateProfile(payload);
      setNotice({ tone: 'teal', message: 'Profile updated in MySQL successfully.' });
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setBusy(false);
    }
  };

  const saveKycOnboarding = async (event) => {
    event.preventDefault();
    setKycBusy(true);
    setNotice(null);
    const completedSteps = [
      Boolean(kycForm.nidNumber.trim()),
      Boolean(kycForm.nomineeName.trim()),
      Boolean(kycForm.bankName.trim() && kycForm.bankAccountLast4.trim()),
      Boolean(kycForm.boAccountNumber.trim()),
    ].filter(Boolean).length;

    const payload = {
      investor: {
        nidNumber: kycForm.nidNumber.trim() || null,
        nomineeName: kycForm.nomineeName.trim() || null,
        nomineeRelation: kycForm.nomineeRelation.trim() || null,
        bankName: kycForm.bankName.trim() || null,
        bankAccountLast4: kycForm.bankAccountLast4.trim() || null,
        boAccountNumber: kycForm.boAccountNumber.trim() || null,
        kycStatus: kycForm.nidNumber.trim() ? 'VERIFIED' : 'PENDING',
        boStatus: kycForm.boAccountNumber.trim() ? 'VERIFIED' : 'PENDING',
        onboardingStep: Math.min(5, completedSteps + 1),
      },
    };
    try {
      await updateProfile(payload);
      setNotice({ tone: 'teal', message: 'KYC, Nominee, Bank & BO details saved to your investor profile.' });
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setKycBusy(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setPasswordBusy(true);
    setNotice(null);
    try {
      await updateProfile({ password: passwords });
      setPasswords({ currentPassword: '', newPassword: '' });
      setNotice({ tone: 'teal', message: 'Password changed successfully.' });
    } catch (error) {
      setNotice({ tone: 'danger', message: error.message });
    } finally {
      setPasswordBusy(false);
    }
  };

  if (!user) return null;

  const stepsDone = [
    { label: 'Verify Identity (NID)', done: Boolean(inv.nidNumber) },
    { label: 'Add Nominee', done: Boolean(inv.nomineeName) },
    { label: 'Connect Bank', done: Boolean(inv.bankName && inv.bankAccountLast4) },
    { label: 'BO Account Active', done: Boolean(inv.boAccountNumber) },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Account & Onboarding"
        title="Profile, KYC & BO settings"
        description="Manage your personal details, complete one-time KYC and BO verification, or update your password."
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Badge tone="brand">{user.role.replaceAll('_', ' ')}</Badge>
        <Badge tone={user.status === 'ACTIVE' ? 'ok' : 'danger'}>{user.status}</Badge>
        {user.role === 'INVESTOR' && (
          <>
            <Badge tone={inv.kycStatus === 'VERIFIED' ? 'ok' : 'warn'}>KYC: {inv.kycStatus || 'PENDING'}</Badge>
            <Badge tone={inv.boStatus === 'VERIFIED' ? 'ok' : 'warn'}>BO: {inv.boStatus || 'PENDING'}</Badge>
          </>
        )}
        <span className="text-xs text-light-900">Member since {formatDate(user.createdAt)}</span>
      </div>

      {notice && <Alert tone={notice.tone} className="mb-5">{notice.message}</Alert>}

      {user.role === 'INVESTOR' && (
        <Card className="mb-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-200 pb-4">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                <ShieldCheck className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-dark-900">One-time KYC, Nominee, Bank &amp; BO Onboarding</h2>
                <p className="text-xs text-light-900">Saved directly to your InvestorProfile record in MySQL.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {stepsDone.map((s) => (
                <span
                  key={s.label}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                    s.done ? 'bg-positive-50 text-positive' : 'bg-light-100 text-light-900'
                  }`}
                >
                  <CheckCircle2 className="size-3" /> {s.label}
                </span>
              ))}
            </div>
          </div>

          <form className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" onSubmit={saveKycOnboarding}>
            <Input label="National ID (NID)" placeholder="e.g. 1995482910482" value={kycForm.nidNumber} onChange={setKyc('nidNumber')} />
            <Input label="Nominee Full Name" placeholder="e.g. Tariq Rahman" value={kycForm.nomineeName} onChange={setKyc('nomineeName')} />
            <Input label="Nominee Relation" placeholder="e.g. Spouse / Parent" value={kycForm.nomineeRelation} onChange={setKyc('nomineeRelation')} />
            <Input label="Connected Bank Name" placeholder="e.g. BRAC Bank PLC" value={kycForm.bankName} onChange={setKyc('bankName')} />
            <Input label="Bank Account Last 4 Digits" maxLength={8} placeholder="e.g. 4829" value={kycForm.bankAccountLast4} onChange={setKyc('bankAccountLast4')} />
            <Input label="CDBL BO Account Number" placeholder="e.g. 1201950074829104" value={kycForm.boAccountNumber} onChange={setKyc('boAccountNumber')} />
            <div className="sm:col-span-2 lg:col-span-3 flex items-center justify-between pt-2">
              <div className="flex items-center gap-2 text-xs text-light-900">
                <span>KYC Status:</span>
                <StatusBadge status={inv.kycStatus || 'PENDING'} />
                <span>BO Status:</span>
                <StatusBadge status={inv.boStatus || 'PENDING'} />
              </div>
              <Button type="submit" loading={kycBusy}>Save KYC &amp; BO Details</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-base font-semibold text-dark-900">Basic details</h2>
          <form className="mt-4 space-y-4" onSubmit={saveProfile}>
            <Input label="Full name" required value={form.name} onChange={set('name')} />
            <Input label="Email" value={user.email} disabled hint="Email changes need administrator support." />
            <Input label="Phone" value={form.phone} onChange={set('phone')} />
            <Select label="Language" value={form.locale} onChange={set('locale')}>
              <option value="en">English</option>
              <option value="bn">বাংলা (Bangla)</option>
            </Select>

            {user.role === 'INVESTOR' && (
              <>
                <Input label="Occupation" value={form.occupation} onChange={set('occupation')} />
                <Input label="Address" value={form.address} onChange={set('address')} />
                <Select label="Self-assessed risk preference" value={form.riskLevel} onChange={set('riskLevel')}>
                  <option value="">Not set</option>
                  <option value="CONSERVATIVE">Conservative</option>
                  <option value="MODERATE">Moderate</option>
                  <option value="AGGRESSIVE">Aggressive</option>
                </Select>
              </>
            )}

            {user.role === 'ORGANIZER' && (
              <>
                <Input label="Organization name" required value={form.organizationName} onChange={set('organizationName')} />
                <Textarea label="Organization description" rows={4} value={form.organizationDescription} onChange={set('organizationDescription')} />
                <p className="text-xs text-light-900">
                  Verification status: <strong>{user.organizerProfile?.verificationStatus}</strong>.
                </p>
              </>
            )}

            <Button type="submit" loading={busy}>Save profile</Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-dark-900">Change password</h2>
          <form className="mt-4 space-y-4" onSubmit={savePassword}>
            <Input
              label="Current password"
              type="password"
              autoComplete="current-password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))}
            />
            <Input
              label="New password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              hint="At least 8 characters, with a letter and a number."
              value={passwords.newPassword}
              onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
            />
            <Button type="submit" variant="secondary" loading={passwordBusy}>Update password</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
