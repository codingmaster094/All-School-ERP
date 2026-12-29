'use client';

import { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Badge } from '@/components/ui';
import { ChildSwitcher } from '@/components/portal/ChildSwitcher';
import { PORTAL_HOMEWORK, PARENT_CHILDREN } from '@/services/portalService';

export default function ParentHomeworkPage() {
  const [childId, setChildId] = useState(PARENT_CHILDREN[0].id);

  const columns = [
    { key: 'subject', label: 'Subject' },
    { key: 'title', label: 'Assignment' },
    { key: 'dueDate', label: 'Due Date' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Submitted' ? 'success' : 'warning'}>
          {row.status}
        </Badge>
      ),
    },
  ];

  return (
    <AppShell role="parent">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Homework
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Track your child&apos;s homework assignments
            </p>
          </div>
          <ChildSwitcher value={childId} onChange={setChildId} />
        </div>

        <DataTable columns={columns} data={PORTAL_HOMEWORK} />
      </div>
    </AppShell>
  );
}
