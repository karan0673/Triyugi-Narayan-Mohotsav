'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, Loader2, Lock, User } from 'lucide-react';
import { type AuthUserDto, loginSchema } from '@triyugi/shared';
import { ApiError, api } from '@/lib/api';
import { fetchMe } from '@/lib/auth-api';

const inputClass =
  'w-full rounded-xl border border-line bg-black/35 py-3 pl-10 text-sm text-pearl shadow-inner placeholder:text-pearl-muted/50 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold/40 transition duration-150';

type FieldErrors = { identifier?: string; password?: string };

function messageFor(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 429) return 'Too many attempts. Please try again in 15 minutes.';
    if (err.code === 'INVALID_CREDENTIALS') return 'Email or mobile number or password is incorrect.';
  }
  return 'Something went wrong. Please try again.';
}

export function LoginForm({ reason }: { reason?: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // If the visitor already has a valid session, skip the form.
  const { data: existingUser } = useQuery({ queryKey: ['me'], queryFn: fetchMe, retry: false });
  useEffect(() => {
    if (existingUser) router.replace('/dashboard');
  }, [existingUser, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsed = loginSchema.safeParse({ identifier, password, rememberMe: remember });
    if (!parsed.success) {
      const errors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors;
        errors[key] ??= issue.message;
      }
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});

    setPending(true);
    try {
      const res = await api<{ user: AuthUserDto }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
        skipRefresh: true,
      });
      queryClient.setQueryData(['me'], res.user);
      router.replace('/dashboard');
    } catch (err) {
      setFormError(messageFor(err));
      setPending(false);
    }
  }

  return (
    <div className="w-full max-w-[440px] rounded-[18px] border border-line bg-[#271017]/90 p-9 shadow-[0_20px_45px_-10px_rgba(0,0,0,0.6)] backdrop-blur-xl sm:p-10">
      <div className="mb-6 flex justify-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/35 bg-[#3a1823]/70 text-gold-soft">
          <Lock className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
        </div>
      </div>

      <div className="mb-6 text-center">
        <h1 className="font-serif text-[2rem] leading-tight text-pearl">Welcome back</h1>
        <p className="mt-2 text-sm font-light leading-relaxed text-pearl-muted">
          Sign in to your family’s private planning space.
        </p>
      </div>

      {reason === 'expired' && !formError ? (
        <p role="status" className="mb-4 rounded-xl border border-line bg-white/5 px-4 py-3 text-sm text-pearl-muted">
          Your session ended. Please log in again.
        </p>
      ) : null}

      {formError ? (
        <p role="alert" className="mb-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          {formError}
        </p>
      ) : null}

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <div>
          <label htmlFor="identifier" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-gold-soft">
            Email or mobile number
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-soft/75" strokeWidth={1.5} aria-hidden="true" />
            <input
              id="identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              placeholder="name@example.com or +91 98765 43210"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              aria-invalid={Boolean(fieldErrors.identifier)}
              aria-describedby={fieldErrors.identifier ? 'identifier-error' : undefined}
              className={`${inputClass} pr-4`}
            />
          </div>
          {fieldErrors.identifier ? (
            <p id="identifier-error" className="mt-1.5 text-xs text-danger">{fieldErrors.identifier}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-gold-soft">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-soft/75" strokeWidth={1.5} aria-hidden="true" />
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? 'password-error' : undefined}
              className={`${inputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-gold-soft/70 hover:text-gold-soft"
            >
              {showPassword ? <EyeOff className="h-4 w-4" strokeWidth={1.5} /> : <Eye className="h-4 w-4" strokeWidth={1.5} />}
            </button>
          </div>
          {fieldErrors.password ? (
            <p id="password-error" className="mt-1.5 text-xs text-danger">{fieldErrors.password}</p>
          ) : null}
        </div>

        <div className="flex items-center justify-between pt-1 text-xs">
          <label className="inline-flex min-h-11 cursor-pointer select-none items-center gap-2 text-pearl-muted hover:text-gold-soft">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 cursor-pointer accent-[#832838]"
            />
            Keep me signed in
          </label>
          <Link href="/forgot-password" className="text-gold-soft underline decoration-gold/40 underline-offset-4 hover:text-gold-pale">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="mt-1 flex h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-gold/30 bg-linear-to-r from-[#7a1f2e] via-[#8c2738] to-[#6d1b28] text-sm font-medium tracking-wide text-gold-pale shadow-[0_0_30px_rgba(131,40,56,0.35)] transition duration-150 hover:from-[#8c2738] hover:to-[#7a1f2e] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Signing in…
            </>
          ) : (
            'Log in'
          )}
        </button>
      </form>

      <div className="mt-6 border-t border-line pt-5">
        <p className="text-center text-xs font-light leading-relaxed text-gold-soft/75">
          Access is by invitation from your host family.
        </p>
      </div>
    </div>
  );
}
