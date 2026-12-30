'use client';

import { useEffect, useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { AdminAvatarField } from '@/components/admin/AdminAvatarField';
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

export default function TeachersPage() {
  const { toast } = useToast();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [open, setOpen] = useState(false);
  const [createdCreds, setCreatedCreds] = useState(null);
  const [form, setForm] = useState({
    name: '',
    subject: 'Mathematics',
    phone: '',
    email: '',
    status: 'Active',
  });

  useEffect(() => {
    fetch('/api/teachers')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (Array.isArray(data.items)) {
          setTeachers(
            data.items.map((t) => ({
              id: t.employeeCode || t._id,
              name: t.name,
              subject: t.subject || '-',
              phone: t.phone || '-',
              email: t.email || '-',
              avatarUrl: t.avatarUrl || '',
              status: t.status,
            }))
          );
        }
      })
      .finally(() => setLoading(false));
  }, []);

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

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const res = await fetch('/api/teachers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const result = await res.json();
      const emp = result.employee || result;
      setTeachers((prev) => [
        {
          id: emp.employeeCode || emp._id,
          name: emp.name,
          subject: emp.subject || '-',
          phone: emp.phone || '-',
          email: emp.email || '-',
          avatarUrl: emp.avatarUrl || form.avatarUrl || '',
          status: emp.status || 'Active',
        },
        ...prev,
      ]);
      setOpen(false);
      setForm({ name: '', subject: 'Mathematics', phone: '', email: '', status: 'Active' });
      if (result.credentials) setCreatedCreds(result.credentials);
      toast({ title: 'Teacher & login created', variant: 'success' });
    } else {
      const err = await res.json().catch(() => ({}));
      toast({ title: err.error || 'Failed to add teacher', variant: 'error' });
    }
  };

  const columns = [
    { key: 'id', label: 'ID' },
    {
      key: 'name',
      label: 'Name',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={row.avatarUrl || '/images/default-avatar.svg'}
            alt={row.name}
            className="h-8 w-8 shrink-0 rounded-full border border-border object-cover"
          />
          <span className="font-medium text-foreground">{row.name}</span>
        </div>
      ),
    },
    { key: 'subject', label: 'Subject' },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email' },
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
              Manage teaching faculty and subjects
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
                  { value: 'Social Studies', label: 'Social Studies' },
                  { value: 'Computer Science', label: 'Computer Science' },
                ]}
              />
            </div>
          </CardContent>
        </Card>

        <DataTable columns={columns} data={filtered} loading={loading} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Teacher">
        <form onSubmit={handleAdd} className="space-y-4">
          <AdminAvatarField
            value={form.avatarUrl}
            onChange={(url) => setForm({ ...form, avatarUrl: url })}
          />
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
              { value: 'Social Studies', label: 'Social Studies' },
              { value: 'Computer Science', label: 'Computer Science' },
            ]}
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

      <Modal
        open={Boolean(createdCreds)}
        onClose={() => setCreatedCreds(null)}
        title="Generated Teacher Credentials"
      >
        {createdCreds && (
          <div className="space-y-3 text-sm">
            <div className="rounded-lg border border-border bg-surface-muted p-3">
              <p>Login ID: <span className="font-mono font-bold">{createdCreds.loginId}</span></p>
              <p>Temporary Password: <span className="font-mono font-bold">{createdCreds.temporaryPassword}</span></p>
            </div>
            <div className="flex justify-end pt-2">
              <Button onClick={() => setCreatedCreds(null)}>Done</Button>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
