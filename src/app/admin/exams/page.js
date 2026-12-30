'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Plus, CheckCircle2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Input, DataTable, Badge, Modal, Tabs, useToast } from '@/components/ui';

export default function AdminExamsPage() {
  const t = useTranslations('adminModules.exams');
  const { toast } = useToast();
  const [exams, setExams] = useState([]);
  const [academicYearId, setAcademicYearId] = useState('');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', classes: 'All Classes', startDate: '2027-01-15', endDate: '2027-01-22' });

  useEffect(() => {
    Promise.all([
      fetch('/api/exams').then((r) => (r.ok ? r.json() : { items: [] })),
      fetch('/api/academic-years').then((r) => (r.ok ? r.json() : { items: [] })),
    ])
      .then(([exData, ayData]) => {
        if (Array.isArray(exData.items)) {
          setExams(exData.items.map((e) => ({ ...e, id: e._id })));
        }
        if (ayData.items?.[0]?._id) {
          setAcademicYearId(ayData.items[0]._id);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !academicYearId) return;
    const res = await fetch('/api/exams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, academicYearId }),
    });
    if (res.ok) {
      const created = await res.json();
      setExams((prev) => [{ ...created, id: created._id }, ...prev]);
      setOpen(false);
      setForm({ name: '', classes: 'All Classes', startDate: '2027-01-15', endDate: '2027-01-22' });
      toast({ title: 'Exam scheduled', variant: 'success' });
    }
  };

  const handlePublish = async (id) => {
    const res = await fetch('/api/exams/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ examId: id, action: 'publish' }),
    });
    if (res.ok) {
      setExams((prev) => prev.map((ex) => (ex.id === id ? { ...ex, status: 'published' } : ex)));
      toast({ title: t('published'), variant: 'success' });
    }
  };

  const scheduleColumns = [
    { key: 'name', label: 'Exam Name' },
    { key: 'classes', label: 'Classes' },
    { key: 'startDate', label: 'Start Date' },
    { key: 'endDate', label: 'End Date' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'published' ? 'success' : 'primary'}>{row.status}</Badge>
      ),
    },
  ];

  const publishColumns = [
    ...scheduleColumns,
    {
      key: 'actions',
      label: 'Action',
      render: (row) =>
        row.status !== 'published' ? (
          <Button size="sm" onClick={() => handlePublish(row.id)}>
            <CheckCircle2 className="h-4 w-4" />
            {t('publish')}
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">Published</span>
        ),
    },
  ];

  const tabItems = [
    { value: 'schedule', label: t('scheduleTab'), content: <DataTable columns={scheduleColumns} data={exams} loading={loading} /> },
    { value: 'publish', label: t('publishTab'), content: <DataTable columns={publishColumns} data={exams} loading={loading} /> },
  ];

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
            {t('createExam')}
          </Button>
        </div>

        <Tabs items={tabItems} defaultValue="schedule" />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={t('createExam')}>
        <form onSubmit={handleAdd} className="space-y-4">
          <Input label="Exam Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Classes" value={form.classes} onChange={(e) => setForm({ ...form, classes: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start Date" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            <Input label="End Date" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">{t('createExam')}</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
