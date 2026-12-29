'use client';

import { AppShell } from '@/components/layout/AppShell';
import { Tabs, DataTable } from '@/components/ui';
import { STUDENT_TIMETABLE } from '@/services/portalService';

export default function StudentTimetablePage() {
  const columns = [
    { key: 'time', label: 'Time' },
    { key: 'subject', label: 'Subject' },
    { key: 'teacher', label: 'Teacher' },
    { key: 'room', label: 'Room' },
  ];

  const tabItems = Object.entries(STUDENT_TIMETABLE).map(([day, periods]) => ({
    value: day,
    label: day,
    content: <DataTable columns={columns} data={periods} keyField="time" />,
  }));

  return (
    <AppShell role="student">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Timetable
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your weekly class schedule
          </p>
        </div>

        <Tabs items={tabItems} defaultValue="Mon" />
      </div>
    </AppShell>
  );
}
