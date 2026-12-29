'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Eye, EyeOff, GraduationCap } from 'lucide-react';
import {
  Button,
  Input,
  Select,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  useToast,
} from '@/components/ui';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { useStaffType } from '@/components/staff/StaffTypeContext';

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { setStaffType } = useStaffType();
  const tApp = useTranslations('app');

  const [loginId, setLoginId] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('admin');
  const [staffType, setLocalStaffType] = useState('accountant');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!loginId.trim()) {
      setServerError('Login ID is required');
      return;
    }
    if (password.length < 6) {
      setServerError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setServerError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loginId,
          email,
          password,
          role,
          staffType: role === 'staff' ? staffType : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || 'Registration failed');
        setSubmitting(false);
        return;
      }

      if (data.staffType) {
        setStaffType(data.staffType);
      }

      toast({ title: 'Account created successfully', variant: 'success' });
      router.push(`/${data.role}`);
    } catch {
      setServerError('Network error. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background px-4 py-6">
      <div className="mx-auto flex w-full max-w-md items-center justify-between pb-6">
        <div className="flex items-center gap-2.5">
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
        <LanguageSwitcher />
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Create an account</CardTitle>
            <CardDescription>Register as an Administrator or Portal User</CardDescription>
          </CardHeader>
          <CardContent>
            {serverError && (
              <div className="mb-4 rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <Input
                label="Login ID"
                placeholder="e.g. ADM-1002 or TCH-104"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                required
              />

              <Input
                label="Email (Optional)"
                type="email"
                placeholder="user@vidyaerp.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <Select
                label="Role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                options={[
                  { value: 'admin', label: 'Administrator' },
                  { value: 'teacher', label: 'Teacher' },
                  { value: 'student', label: 'Student' },
                  { value: 'parent', label: 'Parent' },
                  { value: 'staff', label: 'Staff' },
                ]}
              />

              {role === 'staff' && (
                <Select
                  label="Staff Type"
                  value={staffType}
                  onChange={(e) => setLocalStaffType(e.target.value)}
                  options={[
                    { value: 'accountant', label: 'Accountant' },
                    { value: 'librarian', label: 'Librarian' },
                    { value: 'receptionist', label: 'Receptionist' },
                    { value: 'transport', label: 'Transport' },
                  ]}
                />
              )}

              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
              />

              <Input
                label="Confirm Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <Button type="submit" loading={submitting} className="w-full" size="lg">
                Register
              </Button>
            </form>

            <p className="mt-4 text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
