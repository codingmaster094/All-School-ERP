'use client';

import { useRouter } from 'next/navigation';
import { Clock, CalendarCheck, ClipboardList } from 'lucide-react';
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
  Button,
} from '@/components/ui';
import { TEACHER_DASHBOARD_STATS, TODAY_PERIODS } from '@/services/teacherService';

export default function TeacherDashboardPage() {
  const router = useRouter();
  const columns = [
    { key: 'time', label: 'Time' },
    { key: 'className', label: 'Class' },
    { key: 'subject', label: 'Subject' },
    { key: 'room', label: 'Room' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Completed' ? 'success' : 'primary'}>
          {row.status}
        </Badge>
      ),
    },
  ];

  return (
    <AppShell role="teacher">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Teacher Dashboard
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Today&apos;s schedule, pending attendance, and homework overview
            </p>
          </div>
          <Button onClick={() => router.push('/teacher/attendance')}>
            <CalendarCheck className="h-4 w-4" />
            Mark Attendance
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Today's Periods"
            value={TEACHER_DASHBOARD_STATS.todayPeriods}
            icon={Clock}
            subtitle="2 completed, 3 remaining"
          />
          <StatCard
            title="Pending Attendance"
            value={TEACHER_DASHBOARD_STATS.pendingAttendance}
            icon={CalendarCheck}
            trend={{ label: 'Class 9 - B', positive: false }}
            subtitle="due today"
          />
          <StatCard
            title="Homework Due"
            value={TEACHER_DASHBOARD_STATS.homeworkDue}
            icon={ClipboardList}
            subtitle="active assignments"
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s Periods</CardTitle>
            <CardDescription>Your scheduled classes for today</CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable columns={columns} data={TODAY_PERIODS} />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
