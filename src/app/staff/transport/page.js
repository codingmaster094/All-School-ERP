'use client';

import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Badge } from '@/components/ui';
import { STAFF_TRANSPORT_ROUTES } from '@/services/staffService';

export default function StaffTransportPage() {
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
        <Badge variant={row.status === 'On Route' ? 'success' : 'default'}>
          {row.status}
        </Badge>
      ),
    },
  ];

  return (
    <AppShell role="staff">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Transport
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            School bus routes, drivers, and live status
          </p>
        </div>

        <DataTable columns={columns} data={STAFF_TRANSPORT_ROUTES} />
      </div>
    </AppShell>
  );
}
