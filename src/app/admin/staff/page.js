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

export default function StaffPage() {
  const { toast } = useToast();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [open, setOpen] = useState(false);
  const [createdCreds, setCreatedCreds] = useState(null);
  const [form, setForm] = useState({
    name: '',
    staffType: 'accountant',
    department: 'Finance',
    phone: '',
    status: 'Active',
  });

  useEffect(() => {
    fetch('/api/staff')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (Array.isArray(data.items)) {
          setStaff(
            data.items.map((item) => ({
              id: item.employeeCode || item._id,
              name: item.name,
              role: item.staffType || 'staff',
              department: item.department || '-',
              phone: item.phone || '-',
              avatarUrl: item.avatarUrl || '',
              status: item.status,
            }))
          );
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return staff.filter((item) => {
      const matchesSearch =
        !search ||
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.role.toLowerCase().includes(search.toLowerCase());
      const matchesDept = !deptFilter || item.department === deptFilter;
      return matchesSearch && matchesDept;
    });
  }, [staff, search, deptFilter]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const res = await fetch('/api/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const result = await res.json();
      const emp = result.employee || result;
      setStaff((prev) => [
        {
          id: emp.employeeCode || emp._id,
          name: emp.name,
          role: emp.staffType || 'staff',
          department: emp.department || '-',
          phone: emp.phone || '-',
          avatarUrl: emp.avatarUrl || form.avatarUrl || '',
          status: emp.status || 'Active',
        },
        ...prev,
      ]);
      setOpen(false);
      setForm({ name: '', staffType: 'accountant', department: 'Finance', phone: '', status: 'Active' });
      if (result.credentials) setCreatedCreds(result.credentials);
      toast({ title: 'Staff member & login created', variant: 'success' });
    } else {
      const err = await res.json().catch(() => ({}));
      toast({ title: err.error || 'Failed to add staff', variant: 'error' });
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
    { key: 'role', label: 'Role', render: (row) => <span className="capitalize">{row.role}</span> },
    { key: 'department', label: 'Department' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge variant="success">{row.status}</Badge>,
    },
  ];

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Staff
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage non-teaching staff and departments
            </p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Staff
          </Button>
        </div>

        <Card>
          <CardContent className="pt-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                placeholder="Search by name or role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                rightSlot={<Search className="mr-2 h-4 w-4 text-muted-foreground" />}
              />
              <Select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                options={[
                  { value: '', label: 'All Departments' },
                  { value: 'Finance', label: 'Finance' },
                  { value: 'Library', label: 'Library' },
                  { value: 'Front Office', label: 'Front Office' },
                  { value: 'Transport', label: 'Transport' },
                ]}
              />
            </div>
          </CardContent>
        </Card>

        <DataTable columns={columns} data={filtered} loading={loading} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Staff Member">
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
            label="Staff Type"
            value={form.staffType}
            onChange={(e) => setForm({ ...form, staffType: e.target.value })}
            options={[
              { value: 'accountant', label: 'Accountant' },
              { value: 'librarian', label: 'Librarian' },
              { value: 'receptionist', label: 'Receptionist' },
              { value: 'transport', label: 'Transport' },
            ]}
          />
          <Select
            label="Department"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            options={[
              { value: 'Finance', label: 'Finance' },
              { value: 'Library', label: 'Library' },
              { value: 'Front Office', label: 'Front Office' },
              { value: 'Transport', label: 'Transport' },
            ]}
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Staff</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(createdCreds)}
        onClose={() => setCreatedCreds(null)}
        title="Generated Staff Credentials"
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
