'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  EmptyState,
} from '@/components/ui';

export default function TeacherNoticesPage() {
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    fetch('/api/notices')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (Array.isArray(data.items)) setNotices(data.items);
      })
      .catch(() => {});
  }, []);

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

        {notices.length === 0 ? (
          <EmptyState title="No notices available" />
        ) : (
          <div className="space-y-4">
            {notices.map((notice) => (
              <Card key={notice._id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle>{notice.title}</CardTitle>
                    <Badge variant="primary">
                      {(notice.audienceRoles || []).join(', ') || 'All'}
                    </Badge>
                  </div>
                  <CardDescription>{notice.publishDate}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-foreground">{notice.summary}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
