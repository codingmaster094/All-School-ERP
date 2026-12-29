'use client';

import { useState } from 'react';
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
  useToast,
} from '@/components/ui';
import { INITIAL_ADMIN_NOTICES } from '@/services/adminService';

export default function AdminNoticesPage() {
  const t = useTranslations('adminModules.notices');
  const { toast } = useToast();
  const [notices, setNotices] = useState(INITIAL_ADMIN_NOTICES);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    audienceRoles: 'All Roles',
    audienceClasses: 'All Classes',
    date: '2026-12-29',
    summary: '',
  });

  const handlePublish = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setNotices((prev) => [
      {
        id: `NOT-0${notices.length + 1}`,
        title: form.title,
        date: form.date,
        audience: `${form.audienceRoles} • ${form.audienceClasses}`,
        summary: form.summary,
      },
      ...prev,
    ]);
    setOpen(false);
    setForm({
      title: '',
      audienceRoles: 'All Roles',
      audienceClasses: 'All Classes',
      date: '2026-12-29',
      summary: '',
    });
    toast({ title: t('published'), variant: 'success' });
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

        <div className="space-y-4">
          {notices.map((notice) => (
            <Card key={notice.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>{notice.title}</CardTitle>
                  <Badge variant="primary">{notice.audience}</Badge>
                </div>
                <CardDescription>{notice.date}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground">{notice.summary}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={t('createNotice')}>
        <form onSubmit={handlePublish} className="space-y-4">
          <Input
            label={t('noticeTitle')}
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label={t('audienceRoles')}
              value={form.audienceRoles}
              onChange={(e) => setForm({ ...form, audienceRoles: e.target.value })}
              options={[
                { value: 'All Roles', label: 'All Roles' },
                { value: 'Teachers', label: 'Teachers' },
                { value: 'Students & Parents', label: 'Students & Parents' },
                { value: 'Staff', label: 'Staff' },
              ]}
            />
            <Select
              label={t('audienceClasses')}
              value={form.audienceClasses}
              onChange={(e) => setForm({ ...form, audienceClasses: e.target.value })}
              options={[
                { value: 'All Classes', label: 'All Classes' },
                { value: 'Class 10', label: 'Class 10' },
                { value: 'Class 9', label: 'Class 9' },
                { value: 'Class 8', label: 'Class 8' },
              ]}
            />
          </div>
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
