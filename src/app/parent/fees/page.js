'use client';

import { useState } from 'react';
import { CreditCard } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Badge, Button, useToast } from '@/components/ui';
import { ChildSwitcher } from '@/components/portal/ChildSwitcher';
import { PORTAL_FEES, PARENT_CHILDREN } from '@/services/portalService';

export default function ParentFeesPage() {
  const { toast } = useToast();
  const [childId, setChildId] = useState(PARENT_CHILDREN[0].id);
  const [fees, setFees] = useState(PORTAL_FEES);

  const handlePay = (invoiceId) => {
    setFees((prev) =>
      prev.map((f) => (f.id === invoiceId ? { ...f, status: 'Paid' } : f))
    );
    toast({
      title: 'Payment successful (Demo)',
      description: `Invoice ${invoiceId} marked as Paid.`,
      variant: 'success',
    });
  };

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
    {
      key: 'actions',
      label: 'Payment',
      render: (row) =>
        row.status === 'Due' ? (
          <Button size="sm" onClick={() => handlePay(row.id)}>
            <CreditCard className="h-4 w-4" />
            Pay Now
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">Paid</span>
        ),
    },
  ];

  return (
    <AppShell role="parent">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Fees & Payment
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              View fee invoices and pay pending dues
            </p>
          </div>
          <ChildSwitcher value={childId} onChange={setChildId} />
        </div>

        <DataTable columns={columns} data={fees} />
      </div>
    </AppShell>
  );
}
