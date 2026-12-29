'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Plus, RefreshCw } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Input, DataTable, Badge, Modal, useToast } from '@/components/ui';
import { INITIAL_TRANSPORT_ROUTES } from '@/services/adminService';

export default function AdminTransportPage() {
  const t = useTranslations('adminModules.transport');
  const { toast } = useToast();
  const [routes, setRoutes] = useState(INITIAL_TRANSPORT_ROUTES);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ route: '', bus: '', driver: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.route.trim()) return;
    setRoutes((prev) => [
      { id: `RT-0${routes.length + 1}`, ...form, students: 0, status: 'Active' },
      ...prev,
    ]);
    setOpen(false);
    setForm({ route: '', bus: '', driver: '' });
    toast({ title: 'Transport route added', variant: 'success' });
  };

  const toggleStatus = (id) => {
    setRoutes((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: r.status === 'Active' ? 'Inactive' : 'Active' } : r
      )
    );
    toast({ title: 'Route status updated', variant: 'info' });
  };

  const columns = [
    { key: 'id', label: 'Route ID' },
    { key: 'route', label: 'Route' },
    { key: 'bus', label: 'Bus Number' },
    { key: 'driver', label: 'Driver' },
    { key: 'students', label: 'Students' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Active' ? 'success' : 'default'}>{row.status}</Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => toggleStatus(row.id)}>
          <RefreshCw className="h-4 w-4" />
          {t('toggleStatus')}
        </Button>
      ),
    },
  ];

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('title')}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            {t('addRoute')}
          </Button>
        </div>

        <DataTable columns={columns} data={routes} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={t('addRoute')}>
        <form onSubmit={handleAdd} className="space-y-4">
          <Input label="Route Name" required value={form.route} onChange={(e) => setForm({ ...form, route: e.target.value })} />
          <Input label="Bus Number" required value={form.bus} onChange={(e) => setForm({ ...form, bus: e.target.value })} />
          <Input label="Driver Name" required value={form.driver} onChange={(e) => setForm({ ...form, driver: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">{t('addRoute')}</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
