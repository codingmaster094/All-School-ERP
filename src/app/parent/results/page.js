'use client';

import { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Badge } from '@/components/ui';
import { ChildSwitcher } from '@/components/portal/ChildSwitcher';
import { PUBLISHED_RESULTS, PARENT_CHILDREN } from '@/services/portalService';

export default function ParentResultsPage() {
  const [childId, setChildId] = useState(PARENT_CHILDREN[0].id);

  const columns = [
    { key: 'exam', label: 'Exam' },
    { key: 'subject', label: 'Subject' },
    { key: 'marks', label: 'Marks' },
    { key: 'grade', label: 'Grade' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge variant="success">{row.status}</Badge>,
    },
  ];

  return (
    <AppShell role="parent">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Results
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Published exam results
            </p>
          </div>
          <ChildSwitcher value={childId} onChange={setChildId} />
        </div>

        <DataTable columns={columns} data={PUBLISHED_RESULTS} />
      </div>
    </AppShell>
  );
}
