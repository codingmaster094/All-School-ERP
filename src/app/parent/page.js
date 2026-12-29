'use client';

import { useState } from 'react';
import { CalendarCheck, ClipboardList, Award, CreditCard } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StatCard, Card, CardContent } from '@/components/ui';
import { ChildSwitcher } from '@/components/portal/ChildSwitcher';
import { PARENT_CHILDREN } from '@/services/portalService';

export default function ParentDashboardPage() {
  const [childId, setChildId] = useState(PARENT_CHILDREN[0].id);
  const child = PARENT_CHILDREN.find((c) => c.id === childId) || PARENT_CHILDREN[0];

  return (
    <AppShell role="parent">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Parent Dashboard
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Viewing overview for {child.name} ({child.className})
            </p>
          </div>
          <ChildSwitcher value={childId} onChange={setChildId} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Attendance" value={child.attendancePct} icon={CalendarCheck} subtitle="this month" />
          <StatCard title="Pending Homework" value={child.pendingHomework} icon={ClipboardList} subtitle="due this week" />
          <StatCard title="Published Results" value={child.publishedResults} icon={Award} subtitle="exams" />
          <StatCard title="Pending Fees" value={child.pendingFees} icon={CreditCard} subtitle="current term" />
        </div>

        <Card>
          <CardContent className="pt-5 text-sm text-muted-foreground">
            Use the child selector above to switch between your children&apos;s attendance, homework, results, and fee records.
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
