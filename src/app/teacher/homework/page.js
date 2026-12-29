'use client';

import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  Button,
  Input,
  Select,
  DataTable,
  Badge,
  Modal,
  Card,
  CardContent,
  useToast,
} from '@/components/ui';
import { INITIAL_HOMEWORK } from '@/services/teacherService';

export default function TeacherHomeworkPage() {
  const { toast } = useToast();
  const [homework, setHomework] = useState(INITIAL_HOMEWORK);
  const [classFilter, setClassFilter] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    className: 'Class 10 - A',
    dueDate: '2026-12-31',
  });

  const filtered = useMemo(() => {
    return homework.filter((h) => !classFilter || h.className === classFilter);
  }, [homework, classFilter]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setHomework((prev) => [
      {
        id: `HW-0${homework.length + 1}`,
        ...form,
        submissions: '0 / 40',
        status: 'Active',
      },
      ...prev,
    ]);
    setOpen(false);
    setForm({ title: '', className: 'Class 10 - A', dueDate: '2026-12-31' });
    toast({ title: 'Homework assigned', variant: 'success' });
  };

  const columns = [
    { key: 'title', label: 'Assignment' },
    { key: 'className', label: 'Class' },
    { key: 'dueDate', label: 'Due Date' },
    { key: 'submissions', label: 'Submissions' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Active' ? 'primary' : 'default'}>
          {row.status}
        </Badge>
      ),
    },
  ];

  return (
    <AppShell role="teacher">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Homework
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Assign and track homework across your classes
            </p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Homework
          </Button>
        </div>

        <Card>
          <CardContent className="pt-5">
            <div className="max-w-xs">
              <Select
                label="Filter by Class"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                options={[
                  { value: '', label: 'All Classes' },
                  { value: 'Class 10 - A', label: 'Class 10 - A' },
                  { value: 'Class 10 - B', label: 'Class 10 - B' },
                  { value: 'Class 9 - B', label: 'Class 9 - B' },
                ]}
              />
            </div>
          </CardContent>
        </Card>

        <DataTable columns={columns} data={filtered} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Assign Homework">
        <form onSubmit={handleAdd} className="space-y-4">
          <Input
            label="Homework Title"
            required
            placeholder="e.g. Chapter 5 Exercise 5.1"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <Select
            label="Class & Section"
            value={form.className}
            onChange={(e) => setForm({ ...form, className: e.target.value })}
            options={[
              { value: 'Class 10 - A', label: 'Class 10 - A' },
              { value: 'Class 10 - B', label: 'Class 10 - B' },
              { value: 'Class 9 - B', label: 'Class 9 - B' },
            ]}
          />
          <Input
            label="Due Date"
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Assign</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
