'use client';

import { useEffect, useState } from 'react';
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

export default function ClassesPage() {
  const { toast } = useToast();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    className: 'Class 10',
    section: 'A',
    capacity: '45',
    room: '',
  });

  useEffect(() => {
    fetch('/api/classes')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (Array.isArray(data.items)) {
          const rows = [];
          for (const cls of data.items) {
            for (const sec of cls.sections || [{ name: 'A', capacity: 45, room: '-' }]) {
              rows.push({
                id: `${cls._id}-${sec.name}`,
                className: cls.name,
                section: sec.name,
                capacity: sec.capacity || 45,
                room: sec.room || '-',
              });
            }
          }
          setClasses(rows);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/classes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.className,
        sections: [{ name: form.section, capacity: Number(form.capacity) || 45, room: form.room || 'Room 101' }],
      }),
    });
    if (res.ok) {
      const created = await res.json();
      setClasses((prev) => [
        {
          id: `${created._id}-${form.section}`,
          className: created.name,
          section: form.section,
          capacity: Number(form.capacity) || 45,
          room: form.room || 'Room 101',
        },
        ...prev,
      ]);
      setOpen(false);
      toast({ title: 'Class & section added', variant: 'success' });
    } else {
      const err = await res.json().catch(() => ({}));
      toast({ title: err.error || 'Failed to add class', variant: 'error' });
    }
  };

  const columns = [
    { key: 'className', label: 'Class' },
    {
      key: 'section',
      label: 'Section',
      render: (row) => <Badge variant="primary">Section {row.section}</Badge>,
    },
    { key: 'capacity', label: 'Capacity' },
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
              Manage classes, sections, and room capacity
            </p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Class / Section
          </Button>
        </div>

        <DataTable columns={columns} data={classes} loading={loading} />
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add Class & Section"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Class Name"
              required
              value={form.className}
              onChange={(e) => setForm({ ...form, className: e.target.value })}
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
