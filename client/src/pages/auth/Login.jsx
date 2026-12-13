import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Input } from '../../components/common/Input.jsx';
import { Alert } from '../../components/common/Feedback.jsx';

const schema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

const HOME = { ADMIN: '/admin', ORGANIZER: '/organizer/campaigns', FUND_MANAGER: '/manage/funds', INVESTOR: '/dashboard' };

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  const onSubmit = async (values) => {
    setSubmitting(true);
    setError(null);
    try {
      const user = await login(values);
      const target = location.state?.from || HOME[user.role] || '/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email) => {
    setValue('email', email);
    setValue('password', 'Passw0rd!');
  };

  return (
    <div className="fb-container flex min-h-[75vh] items-center py-10">
      <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-4xl border border-light-200 bg-white shadow-plate md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-dark-900 p-9 text-white md:flex">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/20 px-3 py-1 text-xs font-semibold text-brand-300">
              <Sparkles className="size-3.5" /> FundBridge Smart Wealth
            </span>
            <h2 className="mt-5 font-hero text-3xl font-semibold leading-tight text-white">
              Welcome back to your investment hub
            </h2>
            <p className="mt-2 text-sm text-dark-100">
              Track NAV updates, manage your BO onboarding, and monitor crowdfunding campaigns in real time.
            </p>
          </div>
          <ul className="space-y-3 text-sm text-dark-50">
            {[
              '12+ regulated Bangladeshi mutual funds',
              'Live NAV charts and comparison tools',
              'Source-grounded Finance Buddy AI assistant',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand-500 text-dark-900">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="p-8 sm:p-10">
          <h1 className="text-2xl font-semibold text-dark-900">Sign in</h1>
          <p className="mt-1 text-sm text-light-900">Use your FundBridge account to continue.</p>

          {error && (
            <Alert tone="danger" className="mt-4">
              {error.message}
            </Alert>
          )}

          <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              error={errors.password?.message}
              {...register('password')}
            />
            <Button type="submit" className="w-full" size="md" loading={submitting}>
              Sign in
            </Button>
          </form>

          <p className="mt-4 text-sm text-light-900">
            New to FundBridge?{' '}
            <Link to="/register" className="font-semibold text-brand-800 hover:underline">
              Create an account
            </Link>
          </p>

          <div className="mt-6 rounded-2xl border border-light-200 bg-light-50 p-3.5 text-xs text-light-900">
            <p className="font-semibold text-dark-900">Quick demo sign-in (Passw0rd!)</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                { label: 'Investor', email: 'investor@fundbridge.test' },
                { label: 'Organizer', email: 'organizer@fundbridge.test' },
                { label: 'Fund Manager', email: 'manager@fundbridge.test' },
                { label: 'Admin', email: 'admin@fundbridge.test' },
              ].map((d) => (
                <button
                  key={d.email}
                  type="button"
                  onClick={() => fillDemo(d.email)}
                  className="rounded-full border border-light-300 bg-white px-2.5 py-1 font-medium text-dark-700 hover:border-brand-500 hover:bg-brand-50"
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
