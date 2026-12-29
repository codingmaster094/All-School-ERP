'use client';

import { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { AttendanceCalendar } from '@/components/portal/AttendanceCalendar';
import { ChildSwitcher } from '@/components/portal/ChildSwitcher';
import { MONTHLY_ATTENDANCE_DEC, PARENT_CHILDREN } from '@/services/portalService';

export default function ParentAttendancePage() {
  const [childId, setChildId] = useState(PARENT_CHILDREN[0].id);

  return (
    <AppShell role="parent">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Attendance
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Monthly attendance calendar
            </p>
          </div>
          <ChildSwitcher value={childId} onChange={setChildId} />
        </div>

        <AttendanceCalendar days={MONTHLY_ATTENDANCE_DEC} />
      </div>
    </AppShell>
  );
}
