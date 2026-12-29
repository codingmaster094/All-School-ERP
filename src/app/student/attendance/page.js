'use client';

import { AppShell } from '@/components/layout/AppShell';
import { AttendanceCalendar } from '@/components/portal/AttendanceCalendar';
import { MONTHLY_ATTENDANCE_DEC } from '@/services/portalService';

export default function StudentAttendancePage() {
  return (
    <AppShell role="student">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Attendance
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monthly attendance calendar
          </p>
        </div>

        <AttendanceCalendar days={MONTHLY_ATTENDANCE_DEC} />
      </div>
    </AppShell>
  );
}
