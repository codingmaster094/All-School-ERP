'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Eye, EyeOff, GraduationCap, BookOpen, ShieldCheck, BarChart3 } from 'lucide-react';
import {
  Button,
  Input,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  useToast,
} from '@/components/ui';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { useStaffType } from '@/components/staff/StaffTypeContext';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { setStaffType } = useStaffType();
  const tApp = useTranslations('app');
  const tLogin = useTranslations('login');

  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [mustChange, setMustChange] = useState(false);
  const [pendingRole, setPendingRole] = useState('admin');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const validate = () => {
    const nextErrors = {};
    if (!loginId.trim()) {
      nextErrors.loginId = tLogin('errors.loginIdRequired');
    }
    if (!password) {
      nextErrors.password = tLogin('errors.passwordRequired');
    } else if (password.length < 6) {
      nextErrors.password = tLogin('errors.passwordMin');
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loginId, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || 'Login failed');
        setSubmitting(false);
        return;
      }

      if (data.staffType) {
        setStaffType(data.staffType);
      }

      if (data.mustChangePassword) {
        setPendingRole(data.role);
        setMustChange(true);
        setSubmitting(false);
        return;
      }

      toast({ title: tLogin('success'), variant: 'success' });
      router.push(`/${data.role}`);
    } catch {
      setServerError('Network error. Please try again.');
      setSubmitting(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setServerError('');
    if (newPassword.length < 6) {
      setServerError(tLogin('errors.passwordMin'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setServerError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: password, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || 'Failed to update password');
        setSubmitting(false);
        return;
      }

      toast({ title: tLogin('success'), variant: 'success' });
      router.push(`/${pendingRole}`);
    } catch {
      setServerError('Network error. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-2">
      {/* Left School Illustration Panel (Desktop) */}
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 p-10 text-white">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
            <GraduationCap className="h-6 w-6 text-amber-300" />
          </span>
          <div>
            <p className="text-lg font-bold tracking-tight">{tApp('name')}</p>
            <p className="text-xs text-indigo-200">{tApp('tagline')}</p>
          </div>
        </div>

        <div className="space-y-6 max-w-md">
          <h1 className="text-3xl font-bold leading-tight">
            One unified platform for your entire school.
          </h1>
          <p className="text-sm text-indigo-100/90 leading-relaxed">
            Manage admissions, attendance, fees, exams, library, and payroll with role-based access for administrators, teachers, students, parents, and staff.
          </p>
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="rounded-xl bg-white/10 p-3.5 backdrop-blur-xs">
              <BookOpen className="h-5 w-5 text-amber-300" />
              <p className="mt-2 text-xs font-medium">Academics</p>
            </div>
            <div className="rounded-xl bg-white/10 p-3.5 backdrop-blur-xs">
              <BarChart3 className="h-5 w-5 text-amber-300" />
              <p className="mt-2 text-xs font-medium">Analytics</p>
            </div>
            <div className="rounded-xl bg-white/10 p-3.5 backdrop-blur-xs">
              <ShieldCheck className="h-5 w-5 text-amber-300" />
              <p className="mt-2 text-xs font-medium">Secure</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-indigo-200/80">
          © {new Date().getFullYear()} {tApp('name')}
        </p>
      </div>

      {/* Right Login Form Panel */}
      <div className="flex min-h-screen flex-col px-4 py-6 sm:px-8">
        <div className="mx-auto flex w-full max-w-md items-center justify-between pb-6">
          <div className="flex items-center gap-2.5 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </span>
            <div>
              <p className="text-base font-bold tracking-tight text-foreground">
                {tApp('name')}
              </p>
              <p className="text-xs text-muted-foreground">{tApp('tagline')}</p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <LanguageSwitcher />
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">
                {mustChange ? 'Change Password Required' : tLogin('title')}
              </CardTitle>
              <CardDescription>
                {mustChange
                  ? 'Please set a new password before continuing.'
                  : tLogin('subtitle')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {serverError && (
                <div className="mb-4 rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
                  {serverError}
                </div>
              )}

              {!mustChange ? (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <Input
                    label={tLogin('loginId')}
                    placeholder={tLogin('loginIdPlaceholder')}
                    value={loginId}
                    onChange={(e) => {
                      setLoginId(e.target.value);
                      if (errors.loginId) setErrors((prev) => ({ ...prev, loginId: '' }));
                    }}
                    error={errors.loginId}
                    autoComplete="username"
                  />

                  <Input
                    label={tLogin('password')}
                    type={showPassword ? 'text' : 'password'}
                    placeholder={tLogin('passwordPlaceholder')}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    error={errors.password}
                    autoComplete="current-password"
                    rightSlot={
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? tLogin('hidePassword') : tLogin('showPassword')}
                        className="flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    }
                  />

                  <Button
                    type="submit"
                    loading={submitting}
                    className="w-full"
                    size="lg"
                  >
                    {submitting ? tLogin('signingIn') : tLogin('signIn')}
                  </Button>
                  <p className="pt-1 text-center text-sm text-muted-foreground">
                    New user?{' '}
                    <Link href="/register" className="font-medium text-primary hover:underline">
                      Create an account
                    </Link>
                  </p>
                </form>
              ) : (
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <Input
                    label="New Password"
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <Input
                    label="Confirm New Password"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <Button type="submit" loading={submitting} className="w-full" size="lg">
                    Update Password & Continue
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
