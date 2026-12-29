'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Badge, Button, useToast } from '@/components/ui';
import { STAFF_FEE_INVOICES } from '@/services/staffService';

export default function StaffFeesPage() {
  const { toast } = useToast();
  const [invoices, setInvoices] = useState(STAFF_FEE_INVOICES);

  const handleCollect = (id) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status: 'Paid' } : inv))
    );
    toast({ title: `Fee collected for ${id}`, variant: 'success' });
  };

  const columns = [
    { key: 'id', label: 'Invoice ID' },
    { key: 'student', label: 'Student' },
    { key: 'title', label: 'Fee Title' },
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
    {
      key: 'actions',
      label: 'Action',
      render: (row) =>
        row.status === 'Pending' ? (
          <Button size="sm" onClick={() => handleCollect(row.id)}>
            <CheckCircle2 className="h-4 w-4" />
            Collect Fee
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">Collected</span>
        ),
    },
  ];

  return (
    <AppShell role="staff">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Fee Collection
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Collect student fees and update payment status
          </p>
        </div>

        <DataTable columns={columns} data={invoices} />
      </div>
    </AppShell>
  );
}
