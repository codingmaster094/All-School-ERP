'use client';

import { useState } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Input, DataTable, Badge, Modal, useToast } from '@/components/ui';
import { STAFF_LIBRARY_RECORDS } from '@/services/staffService';

export default function StaffLibraryPage() {
  const { toast } = useToast();
  const [records, setRecords] = useState(STAFF_LIBRARY_RECORDS);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ book: '', student: '', dueDate: '2027-01-10' });

  const handleIssue = (e) => {
    e.preventDefault();
    if (!form.book.trim() || !form.student.trim()) return;
    setRecords((prev) => [
      {
        id: `ISS-0${records.length + 1}`,
        ...form,
        issuedDate: new Date().toISOString().slice(0, 10),
        status: 'Issued',
      },
      ...prev,
    ]);
    setOpen(false);
    setForm({ book: '', student: '', dueDate: '2027-01-10' });
    toast({ title: 'Book issued', variant: 'success' });
  };

  const handleReturn = (id) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'Returned' } : r))
    );
    toast({ title: 'Book marked as returned', variant: 'success' });
  };

  const columns = [
    { key: 'id', label: 'Issue ID' },
    { key: 'book', label: 'Book Title' },
    { key: 'student', label: 'Student' },
    { key: 'dueDate', label: 'Due Date' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Returned' ? 'success' : 'primary'}>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      render: (row) =>
        row.status === 'Issued' ? (
          <Button variant="outline" size="sm" onClick={() => handleReturn(row.id)}>
            <RotateCcw className="h-4 w-4" />
            Return
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">Returned</span>
        ),
    },
  ];

  return (
    <AppShell role="staff">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Library Issue / Return
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Issue books to students and record returns
            </p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Issue Book
          </Button>
        </div>

        <DataTable columns={columns} data={records} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Issue Book">
        <form onSubmit={handleIssue} className="space-y-4">
          <Input label="Book Title" required value={form.book} onChange={(e) => setForm({ ...form, book: e.target.value })} />
          <Input label="Student Name & Class" required value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })} />
          <Input label="Due Date" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Issue Book</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
