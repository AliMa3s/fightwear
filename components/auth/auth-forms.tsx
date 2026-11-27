'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { Logo } from '@/components/logo';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/field';
import { AlertIcon, EyeIcon, EyeOffIcon, WindowsGlyph } from '@/components/ui/icons';
import { CustomerTypeBadge } from '@/components/ui/misc';
import { useToast } from '@/components/ui/toast';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/data/seed';
import { AuthError } from '@/lib/data/users';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { isValidEmail, safeRedirect } from '@/lib/utils';

function useRedirectTarget() {
  return safeRedirect(useSearchParams().get('terug'), routes.account);
}

function errorMessage(error: unknown): string {
  if (error instanceof AuthError) {
    if (error.code === 'email_taken') return t.auth.errors.emailTaken;
    if (error.code === 'invalid_credentials') return t.auth.errors.invalidCredentials;
    if (error.code === 'insecure_context') return t.auth.errors.insecure;
  }
  return t.auth.errors.generic;
}

function PasswordToggle({ visible, onToggle }: { visible: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? t.common.hidePassword : t.common.showPassword}
      aria-pressed={visible}
      className="flex size-11 items-center justify-center rounded-lg text-ink-400 hover:text-ink-100"
    >
      {visible ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
    </button>
  );
}

function SocialButtons() {
  const toast = useToast();
  const soon = () => toast({ tone: 'info', title: t.auth.socialSoon, description: t.auth.socialSoonText });
  const base =
    'flex min-h-12 w-full items-center justify-center gap-3 rounded-lg border border-ink-700 bg-ink-900 px-4 text-[15px] font-semibold text-ink-50 transition-colors hover:border-ink-500 hover:bg-ink-850';
  return (
    <div className="flex flex-col gap-3">
      <button type="button" onClick={soon} className={base}>
        <span aria-hidden="true" className="flex size-6 items-center justify-center rounded-full bg-ink-50 text-[14px] font-bold text-ink-950">
          G
        </span>
        {t.auth.continueWithGoogle}
      </button>
      <button type="button" onClick={soon} className={base}>
        <WindowsGlyph size={18} className="text-ink-200" />
        {t.auth.continueWithMicrosoft}
      </button>
    </div>
  );
}

function Divider() {
  return (
    <div className="my-6 flex items-center gap-4 text-sm text-ink-500">
      <span className="h-px flex-1 bg-ink-800" />
      {t.auth.orEmail}
      <span className="h-px flex-1 bg-ink-800" />
    </div>
  );
}

function AuthShell({ title, text, children, footer }: { title: string; text: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="wrap flex justify-center py-10 sm:py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Logo className="justify-center" markClassName="size-9" textClassName="text-3xl" />
          <h1 className="heading mt-6 text-5xl text-ink-50">{title}</h1>
          <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-ink-400">{text}</p>
        </div>
        <div className="rounded-2xl border border-ink-800 bg-ink-900/60 p-5 shadow-2xl shadow-black/30 sm:p-7">{children}</div>
        <p className="mt-6 text-center text-[15px] text-ink-400">{footer}</p>
      </div>
    </div>
  );
}

function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="flex items-start gap-2 rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-danger">
      <AlertIcon size={18} className="mt-0.5 shrink-0" />
      {message}
    </p>
  );
}

/** Sends logged-in visitors on to where they wanted to go. */
function useRedirectWhenLoggedIn(target: string, enabled: boolean) {
  const { user, ready } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (enabled && ready && user) router.replace(target);
  }, [enabled, ready, user, router, target]);
}

export function LoginForm() {
  const target = useRedirectTarget();
  const router = useRouter();
  const { login } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  useRedirectWhenLoggedIn(target, !submitted);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!isValidEmail(email) || !password) {
      setError(t.auth.errors.invalidCredentials);
      return;
    }
    setBusy(true);
    setSubmitted(true);
    try {
      const user = await login(email, password);
      toast({ title: t.auth.welcomeBack(user.name.split(' ')[0]) });
      router.replace(target);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
      setSubmitted(false);
    }
  };

  return (
    <AuthShell
      title={t.auth.loginTitle}
      text={t.auth.loginText}
      footer={
        <>
          {t.auth.noAccount}{' '}
          <Link href={routes.register(target === routes.account ? undefined : target)} className="font-semibold text-accent-ink hover:underline">
            {t.auth.toRegister}
          </Link>
        </>
      }
    >
      <SocialButtons />
      <Divider />
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <TextField
          label={t.auth.email}
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          label={t.auth.password}
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          suffix={<PasswordToggle visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />}
        />
        <button
          type="button"
          onClick={() => toast({ tone: 'info', title: t.auth.forgot, description: t.auth.forgotText })}
          className="-mt-1 self-start text-sm font-medium text-ink-300 underline decoration-ink-600 underline-offset-4 hover:text-ink-50"
        >
          {t.auth.forgot}
        </button>
        <FormError message={error} />
        <Button type="submit" size="lg" block loading={busy} className="mt-1">
          {busy ? t.auth.loggingIn : t.auth.login}
        </Button>
      </form>

      <div className="mt-6 rounded-xl border border-dashed border-ink-700 p-4">
        <p className="text-sm font-semibold text-ink-100">{t.auth.demoTitle}</p>
        <p className="mt-1 text-sm text-ink-400">
          {t.auth.demoText} {t.auth.demoPassword} <code className="rounded bg-ink-800 px-1.5 py-0.5 text-ink-100">{DEMO_PASSWORD}</code>
        </p>
        <ul className="mt-3 flex flex-col gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <li key={account.email}>
              <button
                type="button"
                onClick={() => {
                  setEmail(account.email);
                  setPassword(DEMO_PASSWORD);
                  setError(null);
                }}
                className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg bg-ink-850 px-3 text-left text-sm text-ink-100 transition-colors hover:bg-ink-800"
              >
                <span className="truncate font-mono text-[13px]">{account.email}</span>
                <CustomerTypeBadge type={account.type} className="h-6 text-[12px]" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </AuthShell>
  );
}

export function RegisterForm() {
  const target = useRedirectTarget();
  const router = useRouter();
  const { register } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<'name' | 'email' | 'password', string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  useRedirectWhenLoggedIn(target, !submitted);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = t.auth.errors.name;
    if (!isValidEmail(form.email)) next.email = t.auth.errors.email;
    if (form.password.length < 8) next.password = t.auth.errors.password;
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    setSubmitted(true);
    try {
      const user = await register(form);
      toast({ title: t.auth.welcome(user.name.split(' ')[0]) });
      router.replace(target);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
      setSubmitted(false);
    }
  };

  return (
    <AuthShell
      title={t.auth.registerTitle}
      text={t.auth.registerText}
      footer={
        <>
          {t.auth.haveAccount}{' '}
          <Link href={routes.login(target === routes.account ? undefined : target)} className="font-semibold text-accent-ink hover:underline">
            {t.auth.toLogin}
          </Link>
        </>
      }
    >
      <SocialButtons />
      <Divider />
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <TextField
          label={t.auth.name}
          autoComplete="name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          error={errors.name}
        />
        <TextField
          label={t.auth.email}
          type="email"
          inputMode="email"
          autoComplete="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          error={errors.email}
        />
        <TextField
          label={t.auth.password}
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          error={errors.password}
          hint={t.auth.passwordHint}
          suffix={<PasswordToggle visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />}
        />
        <FormError message={error} />
        <Button type="submit" size="lg" block loading={busy} className="mt-1">
          {busy ? t.auth.registering : t.auth.register}
        </Button>
      </form>
    </AuthShell>
  );
}
