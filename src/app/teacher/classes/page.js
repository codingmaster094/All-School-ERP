'use client';

import Link from 'next/link';
import { CalendarCheck, ClipboardList } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Badge,
  Button,
} from '@/components/ui';
import { TEACHER_CLASSES } from '@/services/teacherService';

export default function TeacherClassesPage() {
  return (
    <AppShell role="teacher">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            My Classes
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Classes and sections assigned to you
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {TEACHER_CLASSES.map((cls) => (
            <Card key={cls.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>
                    {cls.className} - {cls.section}
                  </CardTitle>
                  <Badge variant="primary">{cls.subject}</Badge>
                </div>
                <CardDescription>
                  {cls.room} • {cls.studentsCount} Students
                </CardDescription>
              </CardHeader>
              <CardContent />
              <CardFooter className="justify-between">
                <Link href="/teacher/attendance" className="flex-1">
                  <Button variant="outline" size="sm" className="w-full">
                    <CalendarCheck className="h-4 w-4" />
                    Attendance
                  </Button>
                </Link>
                <Link href="/teacher/homework" className="flex-1">
                  <Button variant="outline" size="sm" className="w-full">
                    <ClipboardList className="h-4 w-4" />
                    Homework
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
