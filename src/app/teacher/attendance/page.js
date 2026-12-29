'use client';

import { useState } from 'react';
import { CheckCheck, Save } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  Button,
  Select,
  Card,
  CardContent,
  Badge,
  useToast,
} from '@/components/ui';
import { ATTENDANCE_STUDENTS } from '@/services/teacherService';

const STATUS_OPTIONS = [
  { value: 'Present', label: 'P', fullLabel: 'Present', activeClass: 'bg-success text-white border-success' },
  { value: 'Absent', label: 'A', fullLabel: 'Absent', activeClass: 'bg-danger text-white border-danger' },
  { value: 'Late', label: 'L', fullLabel: 'Late', activeClass: 'bg-warning text-white border-warning' },
];

export default function TeacherAttendancePage() {
  const { toast } = useToast();
  const [selectedClass, setSelectedClass] = useState('Class 10 - A');
  const [students, setStudents] = useState(ATTENDANCE_STUDENTS);

  const setStudentStatus = (id, status) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status } : s))
    );
  };

  const markAllPresent = () => {
    setStudents((prev) => prev.map((s) => ({ ...s, status: 'Present' })));
    toast({ title: 'All students marked Present', variant: 'info' });
  };

  const handleSave = () => {
    toast({
      title: 'Attendance saved',
      description: `${selectedClass} attendance recorded for today.`,
      variant: 'success',
    });
  };

  const presentCount = students.filter((s) => s.status === 'Present').length;
  const absentCount = students.filter((s) => s.status === 'Absent').length;
  const lateCount = students.filter((s) => s.status === 'Late').length;

  return (
    <AppShell role="teacher">
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Attendance
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Tap P, A, or L to mark attendance quickly
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={markAllPresent}>
              <CheckCheck className="h-4 w-4" />
              Mark all present
            </Button>
            <Button onClick={handleSave}>
              <Save className="h-4 w-4" />
              Save
            </Button>
          </div>
        </div>

        <Card>
          <CardContent className="pt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:max-w-xs">
              <Select
                label="Class & Section"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                options={[
                  { value: 'Class 10 - A', label: 'Class 10 - A' },
                  { value: 'Class 10 - B', label: 'Class 10 - B' },
                  { value: 'Class 9 - B', label: 'Class 9 - B' },
                ]}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="success">Present: {presentCount}</Badge>
              <Badge variant="danger">Absent: {absentCount}</Badge>
              <Badge variant="warning">Late: {lateCount}</Badge>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-2.5">
          {students.map((student) => (
            <div
              key={student.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3.5"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {student.rollNo}. {student.name}
                </p>
                <p className="text-xs text-muted-foreground">{student.id}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {STATUS_OPTIONS.map((opt) => {
                  const isActive = student.status === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setStudentStatus(student.id, opt.value)}
                      aria-label={`${student.name} ${opt.fullLabel}`}
                      className={`flex h-11 w-11 items-center justify-center rounded-lg border text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer ${
                        isActive
                          ? opt.activeClass
                          : 'border-border bg-surface text-muted-foreground hover:bg-surface-muted'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
