'use client';

import { Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from '@/components/ui';

const STATUS_STYLES = {
  Present: 'bg-success-soft text-success border-success/30',
  Absent: 'bg-danger-soft text-danger border-danger/30',
  Late: 'bg-warning-soft text-warning border-warning/30',
  Holiday: 'bg-surface-muted text-muted-foreground border-border',
};

export function AttendanceCalendar({ monthLabel = 'December 2026', days = [] }) {
  const presentCount = days.filter((d) => d.status === 'Present').length;
  const absentCount = days.filter((d) => d.status === 'Absent').length;
  const lateCount = days.filter((d) => d.status === 'Late').length;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>{monthLabel}</CardTitle>
            <CardDescription>Monthly attendance overview</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="success">Present: {presentCount}</Badge>
            <Badge variant="danger">Absent: {absentCount}</Badge>
            <Badge variant="warning">Late: {lateCount}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-2">
          {days.map((item) => (
            <div
              key={item.day}
              title={`Dec ${item.day}: ${item.status}`}
              className={`flex min-h-[48px] flex-col items-center justify-center rounded-lg border p-1.5 text-xs font-semibold ${
                STATUS_STYLES[item.status] || STATUS_STYLES.Holiday
              }`}
            >
              <span>{item.day}</span>
              <span className="text-[10px] font-medium opacity-80">
                {item.status[0]}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
