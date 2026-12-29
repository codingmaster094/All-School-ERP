'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Plus, CheckCircle2, FileText } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Input, DataTable, Badge, Modal, Tabs, useToast } from '@/components/ui';
import { INITIAL_EXAMS } from '@/services/adminService';

const MARKS_STATUS = [
  { id: 'MS-01', exam: 'Unit Test 3', className: 'Class 10 - A', subject: 'Mathematics', teacher: 'Meera Iyer', status: 'Submitted' },
  { id: 'MS-02', exam: 'Unit Test 3', className: 'Class 10 - B', subject: 'English', teacher: 'Kavita Desai', status: 'Pending' },
  { id: 'MS-03', exam: 'Unit Test 3', className: 'Class 9 - B', subject: 'Science', teacher: 'Arjun Nair', status: 'Submitted' },
];

const REPORT_CARDS = [
  { id: 'RC-01', student: 'Aarav Sharma (10-A)', exam: 'Half Yearly Exam', percentage: '91.4%', grade: 'A+' },
  { id: 'RC-02', student: 'Priya Patel (10-A)', exam: 'Half Yearly Exam', percentage: '88.0%', grade: 'A' },
];

export default function AdminExamsPage() {
  const t = useTranslations('adminModules.exams');
  const { toast } = useToast();
  const [exams, setExams] = useState(INITIAL_EXAMS);
  const [open, setOpen] = useState(false);
  const [reportCard, setReportCard] = useState(null);
  const [form, setForm] = useState({ name: '', classes: 'All Classes', startDate: '', endDate: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setExams((prev) => [
      { id: `EXM-0${exams.length + 1}`, ...form, status: 'Scheduled' },
      ...prev,
    ]);
    setOpen(false);
    setForm({ name: '', classes: 'All Classes', startDate: '', endDate: '' });
    toast({ title: 'Exam scheduled', variant: 'success' });
  };

  const handlePublish = (id) => {
    setExams((prev) => prev.map((ex) => (ex.id === id ? { ...ex, status: 'Published' } : ex)));
    toast({ title: t('published'), variant: 'success' });
  };

  const scheduleColumns = [
    { key: 'id', label: 'Exam ID' },
    { key: 'name', label: 'Exam Name' },
    { key: 'classes', label: 'Classes' },
    { key: 'startDate', label: 'Start Date' },
    { key: 'endDate', label: 'End Date' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Published' ? 'success' : 'primary'}>{row.status}</Badge>
      ),
    },
  ];

  const marksColumns = [
    { key: 'exam', label: 'Exam' },
    { key: 'className', label: 'Class' },
    { key: 'subject', label: 'Subject' },
    { key: 'teacher', label: 'Teacher' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Submitted' ? 'success' : 'warning'}>{row.status}</Badge>
      ),
    },
  ];

  const publishColumns = [
    ...scheduleColumns,
    {
      key: 'actions',
      label: 'Action',
      render: (row) =>
        row.status !== 'Published' ? (
          <Button size="sm" onClick={() => handlePublish(row.id)}>
            <CheckCircle2 className="h-4 w-4" />
            {t('publish')}
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">Published</span>
        ),
    },
  ];

  const reportColumns = [
    { key: 'student', label: 'Student' },
    { key: 'exam', label: 'Exam' },
    { key: 'percentage', label: 'Percentage' },
    { key: 'grade', label: 'Grade', render: (row) => <Badge variant="success">{row.grade}</Badge> },
    {
      key: 'actions',
      label: 'Report Card',
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => setReportCard(row)}>
          <FileText className="h-4 w-4" />
          {t('viewReportCard')}
        </Button>
      ),
    },
  ];

  const tabItems = [
    { value: 'schedule', label: t('scheduleTab'), content: <DataTable columns={scheduleColumns} data={exams} /> },
    { value: 'marks', label: t('marksTab'), content: <DataTable columns={marksColumns} data={MARKS_STATUS} /> },
    { value: 'publish', label: t('publishTab'), content: <DataTable columns={publishColumns} data={exams} /> },
    { value: 'reportCard', label: t('reportCardTab'), content: <DataTable columns={reportColumns} data={REPORT_CARDS} /> },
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

      <Modal open={Boolean(reportCard)} onClose={() => setReportCard(null)} title={t('reportCardTab')}>
        {reportCard && (
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-2 border-b border-border pb-2">
              <dt className="text-muted-foreground">Student</dt>
              <dd className="font-semibold text-foreground">{reportCard.student}</dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-border pb-2">
              <dt className="text-muted-foreground">Exam</dt>
              <dd className="font-medium text-foreground">{reportCard.exam}</dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-border pb-2">
              <dt className="text-muted-foreground">Percentage</dt>
              <dd className="font-bold text-primary">{reportCard.percentage}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Grade</dt>
              <dd><Badge variant="success">{reportCard.grade}</Badge></dd>
            </div>
          </dl>
        )}
      </Modal>
    </AppShell>
  );
}
