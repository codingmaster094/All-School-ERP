'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Input, Select, DataTable, Badge, Modal, useToast } from '@/components/ui';
import { STAFF_ENQUIRIES } from '@/services/staffService';

export default function StaffEnquiriesPage() {
  const { toast } = useToast();
  const [enquiries, setEnquiries] = useState(STAFF_ENQUIRIES);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ studentName: '', classApplied: 'Class 5', parentPhone: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.studentName.trim()) return;
    setEnquiries((prev) => [
      {
        id: `ENQ-0${enquiries.length + 1}`,
        ...form,
        date: new Date().toISOString().slice(0, 10),
        status: 'New',
      },
      ...prev,
    ]);
    setOpen(false);
    setForm({ studentName: '', classApplied: 'Class 5', parentPhone: '' });
    toast({ title: 'Admission enquiry logged', variant: 'success' });
  };

  const columns = [
    { key: 'id', label: 'Enquiry ID' },
    { key: 'studentName', label: 'Student Name' },
    { key: 'classApplied', label: 'Class' },
    { key: 'parentPhone', label: 'Parent Phone' },
    { key: 'date', label: 'Date' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'New' ? 'primary' : 'warning'}>
          {row.status}
        </Badge>
      ),
    },
  ];

  return (
    <AppShell role="staff">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Admission Enquiries
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Front-office admission enquiry log
            </p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            New Enquiry
          </Button>
        </div>

        <DataTable columns={columns} data={enquiries} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Log Admission Enquiry">
        <form onSubmit={handleAdd} className="space-y-4">
          <Input label="Student Name" required value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} />
          <Select
            label="Class Applied"
            value={form.classApplied}
            onChange={(e) => setForm({ ...form, classApplied: e.target.value })}
            options={[
              { value: 'Class 1', label: 'Class 1' },
              { value: 'Class 5', label: 'Class 5' },
              { value: 'Class 8', label: 'Class 8' },
              { value: 'Class 10', label: 'Class 10' },
            ]}
          />
          <Input label="Parent Phone" required value={form.parentPhone} onChange={(e) => setForm({ ...form, parentPhone: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save Enquiry</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
