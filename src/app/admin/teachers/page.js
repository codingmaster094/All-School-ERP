'use client';

import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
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
import { INITIAL_TEACHERS } from '@/services/adminService';

export default function TeachersPage() {
  const { toast } = useToast();
  const [teachers, setTeachers] = useState(INITIAL_TEACHERS);
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    subject: 'Mathematics',
    classes: '',
    phone: '',
    email: '',
    status: 'Active',
  });

  const filtered = useMemo(() => {
    return teachers.filter((t) => {
      const matchesSearch =
        !search ||
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.subject.toLowerCase().includes(search.toLowerCase());
      const matchesSubject = !subjectFilter || t.subject === subjectFilter;
      return matchesSearch && matchesSubject;
    });
  }, [teachers, search, subjectFilter]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setTeachers((prev) => [
      { id: `TCH-${101 + teachers.length}`, ...form },
      ...prev,
    ]);
    setOpen(false);
    setForm({
      name: '',
      subject: 'Mathematics',
      classes: '',
      phone: '',
      email: '',
      status: 'Active',
    });
    toast({ title: 'Teacher added', variant: 'success' });
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'subject', label: 'Subject' },
    { key: 'classes', label: 'Classes' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Active' ? 'success' : 'warning'}>
          {row.status}
        </Badge>
      ),
    },
  ];

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Teachers
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage teaching faculty, subjects, and class assignments
            </p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Teacher
          </Button>
        </div>

        <Card>
          <CardContent className="pt-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                placeholder="Search by teacher name or subject..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                rightSlot={<Search className="mr-2 h-4 w-4 text-muted-foreground" />}
              />
              <Select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                options={[
                  { value: '', label: 'All Subjects' },
                  { value: 'Mathematics', label: 'Mathematics' },
                  { value: 'Science', label: 'Science' },
                  { value: 'English', label: 'English' },
                ]}
              />
            </div>
          </CardContent>
        </Card>

        <DataTable columns={columns} data={filtered} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Teacher">
        <form onSubmit={handleAdd} className="space-y-4">
          <Input
            label="Full Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Select
            label="Subject"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            options={[
              { value: 'Mathematics', label: 'Mathematics' },
              { value: 'Science', label: 'Science' },
              { value: 'English', label: 'English' },
            ]}
          />
          <Input
            label="Assigned Classes"
            placeholder="e.g. Class 9, Class 10"
            value={form.classes}
            onChange={(e) => setForm({ ...form, classes: e.target.value })}
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Teacher</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
