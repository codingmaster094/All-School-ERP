'use client';

import Link from 'next/link';
import { Clock } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { EmptyState, Button } from '@/components/ui';

export function ComingSoonPage({ title, description }) {
  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {title}
          </h1>
        </div>
        <EmptyState
          icon={Clock}
          title="Coming soon"
          description={
            description ||
            `${title} module is under development and will be available in an upcoming release.`
          }
          action={
            <Link href="/admin">
              <Button variant="outline">Back to Dashboard</Button>
            </Link>
          }
        />
      </div>
    </AppShell>
  );
}
