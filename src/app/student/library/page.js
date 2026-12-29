'use client';

import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Badge } from '@/components/ui';
import { LIBRARY_BOOKS } from '@/services/portalService';

export default function StudentLibraryPage() {
  const columns = [
    { key: 'id', label: 'Book ID' },
    { key: 'title', label: 'Title' },
    { key: 'author', label: 'Author' },
    { key: 'issuedDate', label: 'Issued Date' },
    { key: 'dueDate', label: 'Due Date' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Returned' ? 'success' : 'primary'}>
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
            Library
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Books issued to your account
          </p>
        </div>

        <DataTable columns={columns} data={LIBRARY_BOOKS} />
      </div>
    </AppShell>
  );
}
