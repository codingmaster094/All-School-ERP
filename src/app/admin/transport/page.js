'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Input, DataTable, Badge, Modal, useToast } from '@/components/ui';

export default function AdminTransportPage() {
  const t = useTranslations('adminModules.transport');
  const { toast } = useToast();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ routeName: '', busNumber: '', driverName: '', vehicleCapacity: '40' });

  useEffect(() => {
    fetch('/api/transport')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (Array.isArray(data.items)) {
          setRoutes(
            data.items.map((r) => ({
              id: r._id,
              route: r.routeName,
              bus: r.busNumber,
              driver: r.driverName,
              students: `${(r.allottedStudentIds || []).length} / ${r.vehicleCapacity}`,
              status: r.status,
            }))
          );
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.routeName.trim()) return;
    const res = await fetch('/api/transport', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        routeName: form.routeName,
        busNumber: form.busNumber,
        driverName: form.driverName,
        vehicleCapacity: Number(form.vehicleCapacity) || 40,
      }),
    });
    if (res.ok) {
      const r = await res.json();
      setRoutes((prev) => [
        {
          id: r._id,
          route: r.routeName,
          bus: r.busNumber,
          driver: r.driverName,
          students: `0 / ${r.vehicleCapacity}`,
          status: r.status,
        },
        ...prev,
      ]);
      setOpen(false);
      setForm({ routeName: '', busNumber: '', driverName: '', vehicleCapacity: '40' });
      toast({ title: 'Transport route added', variant: 'success' });
    }
  };

  const columns = [
    { key: 'route', label: 'Route' },
    { key: 'bus', label: 'Bus Number' },
    { key: 'driver', label: 'Driver' },
    { key: 'students', label: 'Capacity' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Active' ? 'success' : 'default'}>{row.status}</Badge>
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

        <DataTable columns={columns} data={routes} loading={loading} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={t('addRoute')}>
        <form onSubmit={handleAdd} className="space-y-4">
          <Input label="Route Name" required value={form.routeName} onChange={(e) => setForm({ ...form, routeName: e.target.value })} />
          <Input label="Bus Number" required value={form.busNumber} onChange={(e) => setForm({ ...form, busNumber: e.target.value })} />
          <Input label="Driver Name" required value={form.driverName} onChange={(e) => setForm({ ...form, driverName: e.target.value })} />
          <Input label="Vehicle Capacity" type="number" required value={form.vehicleCapacity} onChange={(e) => setForm({ ...form, vehicleCapacity: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">{t('addRoute')}</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
