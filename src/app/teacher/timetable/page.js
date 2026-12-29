'use client';

import { AppShell } from '@/components/layout/AppShell';
import { Tabs, DataTable } from '@/components/ui';
import { TEACHER_TIMETABLE } from '@/services/teacherService';

export default function TeacherTimetablePage() {
  const columns = [
    { key: 'time', label: 'Time' },
    { key: 'className', label: 'Class' },
    { key: 'subject', label: 'Subject' },
    { key: 'room', label: 'Room' },
  ];

  const tabItems = Object.entries(TEACHER_TIMETABLE).map(([day, periods]) => ({
    value: day,
    label: day,
    content: <DataTable columns={columns} data={periods} keyField="time" />,
  }));

  return (
    <AppShell role="teacher">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Timetable
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your weekly teaching schedule
          </p>
        </div>

        <Tabs items={tabItems} defaultValue="Mon" />
      </div>
    </AppShell>
  );
}
