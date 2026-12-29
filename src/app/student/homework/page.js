'use client';

import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Badge } from '@/components/ui';
import { PORTAL_HOMEWORK } from '@/services/portalService';

export default function StudentHomeworkPage() {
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
    <AppShell role="student">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Homework
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Assigned homework and submission status
          </p>
        </div>

        <DataTable columns={columns} data={PORTAL_HOMEWORK} />
      </div>
    </AppShell>
  );
}
