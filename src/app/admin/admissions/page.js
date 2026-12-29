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
import { INITIAL_ADMISSIONS } from '@/services/adminService';

const STATUS_VARIANT = {
  Approved: 'success',
  Pending: 'warning',
  Review: 'primary',
};

export default function AdmissionsPage() {
  const { toast } = useToast();
  const [admissions, setAdmissions] = useState(INITIAL_ADMISSIONS);
  const [statusFilter, setStatusFilter] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    applicantName: '',
    classApplied: 'Class 6',
    parentName: '',
    phone: '',
    status: 'Pending',
  });

  const filtered = useMemo(() => {
    return admissions.filter(
      (item) => !statusFilter || item.status === statusFilter
    );
  }, [admissions, statusFilter]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.applicantName.trim()) return;
    const nextItem = {
      id: `ADM-2026-0${admissions.length + 1}`,
      ...form,
      appliedDate: new Date().toISOString().slice(0, 10),
    };
    setAdmissions((prev) => [nextItem, ...prev]);
    setOpen(false);
    setForm({
      applicantName: '',
      classApplied: 'Class 6',
      parentName: '',
      phone: '',
      status: 'Pending',
    });
    toast({ title: 'Admission application added', variant: 'success' });
  };

  const columns = [
    { key: 'id', label: 'Application ID' },
    { key: 'applicantName', label: 'Applicant' },
    { key: 'classApplied', label: 'Class' },
    { key: 'parentName', label: 'Parent' },
    { key: 'phone', label: 'Phone' },
    { key: 'appliedDate', label: 'Applied Date' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={STATUS_VARIANT[row.status] || 'default'}>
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
              Admissions
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Track new admission inquiries and application statuses
            </p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            New Application
          </Button>
        </div>

        <Card>
          <CardContent className="pt-5">
            <div className="max-w-xs">
              <Select
                label="Filter by Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: '', label: 'All Statuses' },
                  { value: 'Pending', label: 'Pending' },
                  { value: 'Review', label: 'Review' },
                  { value: 'Approved', label: 'Approved' },
                ]}
              />
            </div>
          </CardContent>
        </Card>

        <DataTable columns={columns} data={filtered} />
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New Admission Application"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <Input
            label="Applicant Name"
            required
            value={form.applicantName}
            onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
          />
          <Select
            label="Class Applied"
            value={form.classApplied}
            onChange={(e) => setForm({ ...form, classApplied: e.target.value })}
            options={[
              { value: 'Class 1', label: 'Class 1' },
              { value: 'Class 6', label: 'Class 6' },
              { value: 'Class 9', label: 'Class 9' },
              { value: 'Class 10', label: 'Class 10' },
            ]}
          />
          <Input
            label="Parent Name"
            value={form.parentName}
            onChange={(e) => setForm({ ...form, parentName: e.target.value })}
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
            <Button type="submit">Submit Application</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
