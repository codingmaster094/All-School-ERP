'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Save, ShieldAlert, KeyRound } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Input,
  Select,
  Button,
  Tabs,
  DataTable,
  Badge,
  Modal,
  useToast,
} from '@/components/ui';

export default function AdminSettingsPage() {
  const t = useTranslations('adminModules.settings');
  const { toast } = useToast();
  const [schoolName, setSchoolName] = useState('VidyaERP Public School');
  const [academicYear, setAcademicYear] = useState('2026-2027');
  const [defaultLanguage, setDefaultLanguage] = useState('en');
  const [logoName, setLogoName] = useState('school-logo.png');

  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [editingUser, setEditingUser] = useState(null);
  const [newLoginId, setNewLoginId] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingUser, setSavingUser] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/users')
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((data) => {
        if (active && Array.isArray(data.items)) {
          setUsers(data.items);
        }
      })
      .finally(() => {
        if (active) setLoadingUsers(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    toast({ title: t('saved'), variant: 'success' });
  };

  const toggleBlock = async (row) => {
    const nextStatus = row.status === 'Active' ? 'Blocked' : 'Active';
    const res = await fetch(`/api/admin/users/${row.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const updated = await res.json();
      setUsers((prev) => prev.map((u) => (u.id === row.id ? updated : u)));
      toast({ title: `User ${nextStatus.toLowerCase()}`, variant: 'info' });
    } else {
      toast({ title: 'Failed to update user', variant: 'error' });
    }
  };

  const openEditModal = (row) => {
    setEditingUser(row);
    setNewLoginId(row.loginId);
    setNewPassword('');
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setSavingUser(true);
    const payload = { loginId: newLoginId };
    if (newPassword.trim()) payload.password = newPassword;

    const res = await fetch(`/api/admin/users/${editingUser.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    setSavingUser(false);

    if (res.ok) {
      const updated = await res.json();
      setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? updated : u)));
      setEditingUser(null);
      toast({ title: 'Login ID / Password updated', variant: 'success' });
    } else {
      const err = await res.json().catch(() => ({}));
      toast({ title: err.error || 'Update failed', variant: 'error' });
    }
  };

  const userColumns = [
    { key: 'loginId', label: 'Login ID' },
    { key: 'name', label: 'Name' },
    {
      key: 'role',
      label: 'Role',
      render: (row) => (
        <span className="capitalize">
          {row.role}
          {row.staffType ? ` (${row.staffType})` : ''}
        </span>
      ),
    },
    { key: 'email', label: 'Email' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Active' ? 'success' : 'danger'}>{row.status}</Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="outline" onClick={() => openEditModal(row)}>
            <KeyRound className="h-4 w-4" />
            Edit ID / Password
          </Button>
          <Button size="sm" variant="outline" onClick={() => toggleBlock(row)}>
            <ShieldAlert className="h-4 w-4" />
            {row.status === 'Active' ? t('block') : t('unblock')}
          </Button>
        </div>
      ),
    },
  ];

  const tabItems = [
    {
      value: 'profile',
      label: t('profileTab'),
      content: (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>{t('profileTab')}</CardTitle>
            <CardDescription>{t('subtitle')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <Input label={t('schoolName')} value={schoolName} onChange={(e) => setSchoolName(e.target.value)} />
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-foreground">{t('logo')}</label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLogoName(e.target.files?.[0]?.name || 'school-logo.png')}
                    className="block w-full text-sm text-muted-foreground file:mr-3 file:min-h-[44px] file:rounded-lg file:border file:border-border file:bg-surface-muted file:px-4 file:text-sm file:font-medium file:text-foreground"
                  />
                </div>
                <p className="text-xs text-muted-foreground">{logoName}</p>
              </div>
              <Select
                label={t('academicYear')}
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                options={[
                  { value: '2025-2026', label: '2025-2026' },
                  { value: '2026-2027', label: '2026-2027' },
                ]}
              />
              <Select
                label={t('defaultLanguage')}
                value={defaultLanguage}
                onChange={(e) => setDefaultLanguage(e.target.value)}
                options={[
                  { value: 'en', label: 'English' },
                  { value: 'hi', label: 'हिन्दी' },
                  { value: 'gu', label: 'ગુજરાતી' },
                  { value: 'mr', label: 'मराठी' },
                ]}
              />
              <div className="pt-2">
                <Button type="submit">
                  <Save className="h-4 w-4" />
                  {t('saveSettings')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ),
    },
    {
      value: 'users',
      label: t('usersTab'),
      content: <DataTable columns={userColumns} data={users} loading={loadingUsers} />,
    },
  ];

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>

        <Tabs items={tabItems} defaultValue="profile" />
      </div>

      <Modal
        open={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        title="Edit Login ID & Password"
      >
        <form onSubmit={handleSaveUser} className="space-y-4">
          <Input
            label="Login ID"
            required
            value={newLoginId}
            onChange={(e) => setNewLoginId(e.target.value)}
          />
          <Input
            label="New Password (leave blank to keep current)"
            type="password"
            placeholder="Min 6 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditingUser(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={savingUser}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
