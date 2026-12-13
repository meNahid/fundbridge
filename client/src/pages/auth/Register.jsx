import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Input, Select } from '../../components/common/Input.jsx';
import { Alert } from '../../components/common/Feedback.jsx';

const schema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name').max(120),
    email: z.string().min(1, 'Email is required').email('Enter a valid email'),
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Za-z]/, 'Include a letter')
      .regex(/[0-9]/, 'Include a number'),
    role: z.enum(['INVESTOR', 'ORGANIZER']),
    organizationName: z.string().trim().max(160).optional(),
  })
  .refine((data) => data.role !== 'ORGANIZER' || (data.organizationName && data.organizationName.length >= 2), {
    path: ['organizationName'],
    message: 'Organization name is required for organizers',
  });

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { role: 'INVESTOR' } });

  const role = watch('role');

  const onSubmit = async (values) => {
    setSubmitting(true);
    setError(null);
    try {
      const user = await registerUser(values);
      navigate(user.role === 'ORGANIZER' ? '/organizer/campaigns' : '/dashboard', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fb-container py-10">
      <div className="mx-auto max-w-lg rounded-4xl border border-light-200 bg-white p-8 shadow-plate sm:p-10">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-800">Start in 2 minutes</p>
        <h1 className="mt-1 text-2xl font-semibold text-dark-900">Create your account</h1>
        <p className="mt-1 text-sm text-light-900">
          Investors explore funds and campaigns. Organizers submit crowdfunding campaigns for review.
        </p>

        {error && (
          <Alert tone="danger" className="mt-4">
            {error.message}
            {error.errors?.length > 0 && (
              <ul className="mt-1 list-inside list-disc text-xs">
                {error.errors.map((e) => (
                  <li key={`${e.field}-${e.message}`}>{e.message}</li>
                ))}
              </ul>
            )}
          </Alert>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Input label="Full name" error={errors.name?.message} {...register('name')} />
          <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            hint="At least 8 characters, with a letter and a number."
            error={errors.password?.message}
            {...register('password')}
          />
          <Select label="I am joining as" error={errors.role?.message} {...register('role')}>
            <option value="INVESTOR">Investor</option>
            <option value="ORGANIZER">Project organizer</option>
          </Select>
          {role === 'ORGANIZER' && (
            <Input
              label="Organization name"
              hint="Shown on your campaign pages."
              error={errors.organizationName?.message}
              {...register('organizationName')}
            />
          )}
          <Button type="submit" className="w-full" loading={submitting}>
            Create account
          </Button>
        </form>

        <p className="mt-4 text-xs text-light-900">
          By creating an account you acknowledge FundBridge is an academic simulation prototype. All investments and contributions are simulated.
        </p>
        <p className="mt-3 text-sm text-light-900">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-brand-800 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
