'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  Button,
  Input,
  Select,
  DataTable,
  Badge,
  Modal,
  useToast,
} from '@/components/ui';
import { INITIAL_TEACHER_LEAVES } from '@/services/teacherService';

export default function TeacherLeavePage() {
  const { toast } = useToast();
  const [leaves, setLeaves] = useState(INITIAL_TEACHER_LEAVES);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    type: 'Casual Leave',
    from: '',
    to: '',
    reason: '',
  });

  const handleApply = (e) => {
    e.preventDefault();
    if (!form.from || !form.to || !form.reason.trim()) return;
    setLeaves((prev) => [
      {
        id: `LV-0${leaves.length + 1}`,
        ...form,
        days: 1,
        status: 'Pending',
      },
      ...prev,
    ]);
    setOpen(false);
    setForm({ type: 'Casual Leave', from: '', to: '', reason: '' });
    toast({ title: 'Leave application submitted', variant: 'success' });
  };

  const columns = [
    { key: 'type', label: 'Leave Type' },
    { key: 'from', label: 'From' },
    { key: 'to', label: 'To' },
    { key: 'reason', label: 'Reason' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Approved' ? 'success' : 'warning'}>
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
              Leave
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Apply for leave and track approval status
            </p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Apply Leave
          </Button>
        </div>

        <DataTable columns={columns} data={leaves} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Apply for Leave">
        <form onSubmit={handleApply} className="space-y-4">
          <Select
            label="Leave Type"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            options={[
              { value: 'Casual Leave', label: 'Casual Leave' },
              { value: 'Sick Leave', label: 'Sick Leave' },
              { value: 'Earned Leave', label: 'Earned Leave' },
            ]}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="From Date"
              type="date"
              required
              value={form.from}
              onChange={(e) => setForm({ ...form, from: e.target.value })}
            />
            <Input
              label="To Date"
              type="date"
              required
              value={form.to}
              onChange={(e) => setForm({ ...form, to: e.target.value })}
            />
          </div>
          <Input
            label="Reason"
            required
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Submit</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
