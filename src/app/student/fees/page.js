'use client';

import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Badge } from '@/components/ui';
import { PORTAL_FEES } from '@/services/portalService';

export default function StudentFeesPage() {
  const columns = [
    { key: 'id', label: 'Invoice ID' },
    { key: 'title', label: 'Fee Title' },
    { key: 'dueDate', label: 'Due Date' },
    { key: 'amount', label: 'Amount' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Paid' ? 'success' : 'warning'}>
          {row.status}
        </Badge>
      ),
    },
  ];

  return (
    <AppShell role="student">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Fees
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View your fee invoices and payment status
          </p>
        </div>

        <DataTable columns={columns} data={PORTAL_FEES} />
      </div>
    </AppShell>
  );
}
