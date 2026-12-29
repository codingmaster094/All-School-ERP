'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Check, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Badge, Button, useToast } from '@/components/ui';
import { INITIAL_ADMIN_LEAVES } from '@/services/adminService';

export default function AdminLeavePage() {
  const t = useTranslations('adminModules.leave');
  const { toast } = useToast();
  const [leaves, setLeaves] = useState(INITIAL_ADMIN_LEAVES);

  const updateStatus = (id, status) => {
    setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    toast({
      title: status === 'Approved' ? t('approved') : t('rejected'),
      variant: status === 'Approved' ? 'success' : 'info',
    });
  };

  const columns = [
    { key: 'applicant', label: 'Applicant' },
    { key: 'type', label: 'Type' },
    { key: 'from', label: 'From' },
    { key: 'to', label: 'To' },
    { key: 'reason', label: 'Reason' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge
          variant={
            row.status === 'Approved'
              ? 'success'
              : row.status === 'Rejected'
              ? 'danger'
              : 'warning'
          }
        >
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      render: (row) =>
        row.status === 'Pending' ? (
          <div className="flex items-center gap-1">
            <Button size="sm" variant="outline" onClick={() => updateStatus(row.id, 'Approved')} aria-label="Approve">
              <Check className="h-4 w-4 text-success" />
            </Button>
            <Button size="sm" variant="outline" onClick={() => updateStatus(row.id, 'Rejected')} aria-label="Reject">
              <X className="h-4 w-4 text-danger" />
            </Button>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">{row.status}</span>
        ),
    },
  ];

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>

        <DataTable columns={columns} data={leaves} />
      </div>
    </AppShell>
  );
}
