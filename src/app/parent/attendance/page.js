'use client';

import { useEffect, useState } from 'react';
import { CalendarCheck, UserCheck, UserX, Clock } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StatCard } from '@/components/ui';
import { AttendanceCalendar } from '@/components/portal/AttendanceCalendar';
import { ChildSwitcher } from '@/components/portal/ChildSwitcher';
import { MONTHLY_ATTENDANCE_DEC, PARENT_CHILDREN } from '@/services/portalService';

export default function ParentAttendancePage() {
  const [childId, setChildId] = useState(PARENT_CHILDREN[0].id);
  const [records, setRecords] = useState([]);

  useEffect(() => {
    fetch('/api/attendance/students')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (Array.isArray(data.items)) setRecords(data.items);
      })
      .catch(() => {});
  }, [childId]);

  const presentCount = records.filter((r) => r.status === 'Present').length;
  const absentCount = records.filter((r) => r.status === 'Absent').length;
  const lateCount = records.filter((r) => r.status === 'Late').length;
  const total = records.length;
  const rate = total > 0 ? `${Math.round((presentCount / total) * 100)}%` : '95%';

  return (
    <AppShell role="parent">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Attendance
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Present, absent, and monthly attendance calendar
            </p>
          </div>
          <ChildSwitcher value={childId} onChange={setChildId} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Attendance Rate" value={rate} icon={CalendarCheck} subtitle="overall" />
          <StatCard title="Present Days" value={String(presentCount)} icon={UserCheck} subtitle="recorded" />
          <StatCard title="Absent Days" value={String(absentCount)} icon={UserX} subtitle="recorded" />
          <StatCard title="Late Days" value={String(lateCount)} icon={Clock} subtitle="recorded" />
        </div>

        <AttendanceCalendar days={MONTHLY_ATTENDANCE_DEC} />
      </div>
    </AppShell>
  );
}
