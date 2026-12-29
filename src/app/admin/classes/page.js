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
import { INITIAL_CLASSES } from '@/services/adminService';

export default function ClassesPage() {
  const { toast } = useToast();
  const [classes, setClasses] = useState(INITIAL_CLASSES);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    className: 'Class 10',
    section: 'A',
    classTeacher: '',
    capacity: '45',
    room: '',
  });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.classTeacher.trim()) return;
    setClasses((prev) => [
      {
        id: `CLS-${Date.now().toString().slice(-4)}`,
        className: form.className,
        section: form.section,
        classTeacher: form.classTeacher,
        studentsCount: 0,
        capacity: Number(form.capacity) || 45,
        room: form.room || 'Room 101',
      },
      ...prev,
    ]);
    setOpen(false);
    setForm({
      className: 'Class 10',
      section: 'A',
      classTeacher: '',
      capacity: '45',
      room: '',
    });
    toast({ title: 'Class & section added', variant: 'success' });
  };

  const columns = [
    { key: 'className', label: 'Class' },
    {
      key: 'section',
      label: 'Section',
      render: (row) => <Badge variant="primary">Section {row.section}</Badge>,
    },
    { key: 'classTeacher', label: 'Class Teacher' },
    {
      key: 'studentsCount',
      label: 'Strength',
      render: (row) => `${row.studentsCount} / ${row.capacity}`,
    },
    { key: 'room', label: 'Room' },
  ];

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Classes & Sections
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage classes, sections, class teachers, and room capacity
            </p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Class / Section
          </Button>
        </div>

        <DataTable columns={columns} data={classes} />
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add Class & Section"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Class"
              value={form.className}
              onChange={(e) => setForm({ ...form, className: e.target.value })}
              options={[
                { value: 'Class 8', label: 'Class 8' },
                { value: 'Class 9', label: 'Class 9' },
                { value: 'Class 10', label: 'Class 10' },
              ]}
            />
            <Select
              label="Section"
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value })}
              options={[
                { value: 'A', label: 'Section A' },
                { value: 'B', label: 'Section B' },
                { value: 'C', label: 'Section C' },
              ]}
            />
          </div>
          <Input
            label="Class Teacher"
            required
            value={form.classTeacher}
            onChange={(e) => setForm({ ...form, classTeacher: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Capacity"
              type="number"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
            />
            <Input
              label="Room"
              placeholder="e.g. Room 204"
              value={form.room}
              onChange={(e) => setForm({ ...form, room: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Class</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
