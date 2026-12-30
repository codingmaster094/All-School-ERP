'use client';

import { useEffect, useState } from 'react';
import { CalendarCheck, ClipboardList, Award, CreditCard, MessageCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  StatCard,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Badge,
  EmptyState,
} from '@/components/ui';
import { ChildSwitcher } from '@/components/portal/ChildSwitcher';
import { PARENT_CHILDREN } from '@/services/portalService';

export default function ParentDashboardPage() {
  const [childId, setChildId] = useState(PARENT_CHILDREN[0].id);
  const child = PARENT_CHILDREN.find((c) => c.id === childId) || PARENT_CHILDREN[0];

  const [notices, setNotices] = useState([]);
  const [homework, setHomework] = useState([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/notices').then((r) => (r.ok ? r.json() : { items: [] })),
      fetch('/api/homework').then((r) => (r.ok ? r.json() : { items: [] })),
    ])
      .then(([nData, hData]) => {
        if (Array.isArray(nData.items)) setNotices(nData.items.slice(0, 3));
        if (Array.isArray(hData.items)) setHomework(hData.items.slice(0, 3));
      })
      .catch(() => {});
  }, []);

  const whatsappText = encodeURIComponent(
    `Hello VidyaERP School Office, I am the parent of ${child.name} (${child.className}). I would like to connect regarding my child's progress.`
  );
  const whatsappUrl = `https://wa.me/917926501234?text=${whatsappText}`;

  return (
    <AppShell role="parent">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Parent Dashboard
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Viewing overview for {child.name} ({child.className})
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <ChildSwitcher value={childId} onChange={setChildId} />
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline">
                <MessageCircle className="h-4 w-4 text-success" />
                Connect with WhatsApp
              </Button>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Attendance" value={child.attendancePct} icon={CalendarCheck} subtitle="this month" />
          <StatCard title="Pending Homework" value={String(homework.length || child.pendingHomework)} icon={ClipboardList} subtitle="active assignments" />
          <StatCard title="Published Results" value={child.publishedResults} icon={Award} subtitle="exams" />
          <StatCard title="Pending Fees" value={child.pendingFees} icon={CreditCard} subtitle="current term" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest homework & school updates for {child.name}</CardDescription>
            </CardHeader>
            <CardContent>
              {homework.length === 0 ? (
                <EmptyState title="No recent homework activity" />
              ) : (
                <ul className="space-y-2.5">
                  {homework.map((hw) => (
                    <li key={hw._id} className="flex items-center justify-between gap-2 rounded-lg border border-border p-3 text-sm">
                      <div>
                        <p className="font-semibold text-foreground">{hw.title}</p>
                        <p className="text-xs text-muted-foreground">Due: {hw.dueDate}</p>
                      </div>
                      <Badge variant="primary">{hw.subjectId?.name || 'Subject'}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>School Notices</CardTitle>
              <CardDescription>Latest announcements for parents</CardDescription>
            </CardHeader>
            <CardContent>
              {notices.length === 0 ? (
                <EmptyState title="No notices available" />
              ) : (
                <ul className="space-y-2.5">
                  {notices.map((n) => (
                    <li key={n._id} className="rounded-lg border border-border p-3 text-sm">
                      <p className="font-semibold text-foreground">{n.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{n.publishDate}</p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
