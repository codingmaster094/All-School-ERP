'use client';

import { CalendarCheck, ClipboardList, Award, CreditCard } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  StatCard,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  DataTable,
  Badge,
} from '@/components/ui';
import { PORTAL_HOMEWORK, STUDENT_PROFILE } from '@/services/portalService';

export default function StudentDashboardPage() {
  const hwColumns = [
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
            Welcome, {STUDENT_PROFILE.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {STUDENT_PROFILE.className} - {STUDENT_PROFILE.section} • Roll #{STUDENT_PROFILE.rollNo}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Attendance" value="95%" icon={CalendarCheck} subtitle="this month" />
          <StatCard title="Pending Homework" value="2" icon={ClipboardList} subtitle="due this week" />
          <StatCard title="Published Results" value="3" icon={Award} subtitle="Half Yearly" />
          <StatCard title="Fee Status" value="1 Due" icon={CreditCard} subtitle="Term 4" />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Homework</CardTitle>
            <CardDescription>Your latest assignments</CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable columns={hwColumns} data={PORTAL_HOMEWORK} />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
