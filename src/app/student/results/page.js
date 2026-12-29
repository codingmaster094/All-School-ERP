'use client';

import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Badge } from '@/components/ui';
import { PUBLISHED_RESULTS } from '@/services/portalService';

export default function StudentResultsPage() {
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
    <AppShell role="student">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Results
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Published exam results
          </p>
        </div>

        <DataTable columns={columns} data={PUBLISHED_RESULTS} />
      </div>
    </AppShell>
  );
}
