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
import { INITIAL_STAFF } from '@/services/adminService';

export default function StaffPage() {
  const { toast } = useToast();
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    role: '',
    department: 'Finance',
    phone: '',
    shift: 'Morning',
    status: 'Active',
  });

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

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setStaff((prev) => [
      { id: `STF-${201 + staff.length}`, ...form },
      ...prev,
    ]);
    setOpen(false);
    setForm({
      name: '',
      role: '',
      department: 'Finance',
      phone: '',
      shift: 'Morning',
      status: 'Active',
    });
    toast({ title: 'Staff member added', variant: 'success' });
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'role', label: 'Role' },
    { key: 'department', label: 'Department' },
    { key: 'shift', label: 'Shift' },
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
              Manage non-teaching staff, departments, and shifts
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
                  { value: 'Transport', label: 'Transport' },
                ]}
              />
            </div>
          </CardContent>
        </Card>

        <DataTable columns={columns} data={filtered} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Staff Member">
        <form onSubmit={handleAdd} className="space-y-4">
          <Input
            label="Full Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            label="Role / Designation"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          />
          <Select
            label="Department"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            options={[
              { value: 'Finance', label: 'Finance' },
              { value: 'Library', label: 'Library' },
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
    </AppShell>
  );
}
