'use client';

import { AppShell } from '@/components/layout/AppShell';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
} from '@/components/ui';
import { TEACHER_NOTICES } from '@/services/teacherService';

export default function TeacherNoticesPage() {
  return (
    <AppShell role="teacher">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Notices
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            School announcements and circulars
          </p>
        </div>

        <div className="space-y-4">
          {TEACHER_NOTICES.map((notice) => (
            <Card key={notice.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>{notice.title}</CardTitle>
                  <Badge variant="primary">{notice.audience}</Badge>
                </div>
                <CardDescription>{notice.date}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground">{notice.summary}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
