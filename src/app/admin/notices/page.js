'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  Button,
  Input,
  Select,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Modal,
  EmptyState,
  useToast,
} from '@/components/ui';

export default function AdminNoticesPage() {
  const t = useTranslations('adminModules.notices');
  const { toast } = useToast();
  const [notices, setNotices] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    audienceRole: 'student',
    date: new Date().toISOString().slice(0, 10),
    summary: '',
  });

  useEffect(() => {
    fetch('/api/notices')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (Array.isArray(data.items)) setNotices(data.items);
      })
      .catch(() => {});
  }, []);

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const roles =
      form.audienceRole === 'all'
        ? ['admin', 'teacher', 'student', 'parent', 'staff']
        : [form.audienceRole];

    const res = await fetch('/api/notices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: form.title,
        summary: form.summary,
        audienceRoles: roles,
        publishDate: form.date,
      }),
    });

    if (res.ok) {
      const created = await res.json();
      setNotices((prev) => [created, ...prev]);
      setOpen(false);
      setForm({ title: '', audienceRole: 'student', date: new Date().toISOString().slice(0, 10), summary: '' });
      toast({ title: t('published'), variant: 'success' });
    } else {
      const err = await res.json().catch(() => ({}));
      toast({ title: err.error || 'Failed to publish notice', variant: 'error' });
    }
  };

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('title')}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            {t('createNotice')}
          </Button>
        </div>

        {notices.length === 0 ? (
          <EmptyState title="No notices published yet" />
        ) : (
          <div className="space-y-4">
            {notices.map((notice) => (
              <Card key={notice._id || notice.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle>{notice.title}</CardTitle>
                    <Badge variant="primary">
                      {(notice.audienceRoles || []).join(', ') || 'All'}
                    </Badge>
                  </div>
                  <CardDescription>{notice.publishDate}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-foreground">{notice.summary}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={t('createNotice')}>
        <form onSubmit={handlePublish} className="space-y-4">
          <Input
            label={t('noticeTitle')}
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <Select
            label={t('audienceRoles')}
            value={form.audienceRole}
            onChange={(e) => setForm({ ...form, audienceRole: e.target.value })}
            options={[
              { value: 'all', label: 'All Roles' },
              { value: 'teacher', label: 'Teachers' },
              { value: 'student', label: 'Students' },
              { value: 'parent', label: 'Parents' },
              { value: 'staff', label: 'Staff' },
            ]}
          />
          <Input
            label={t('publishDate')}
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />
          <Input
            label={t('summary')}
            required
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">{t('createNotice')}</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
