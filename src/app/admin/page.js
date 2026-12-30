'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  GraduationCap,
  Users,
  IndianRupee,
  AlertCircle,
  UserPlus,
  Bell,
  CreditCard,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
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
  SkeletonCard,
  EmptyState,
} from '@/components/ui';

function formatINR(paise) {
  return `₹${Math.round((paise || 0) / 100).toLocaleString('en-IN')}`;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [notices, setNotices] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/dashboard').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/notices').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/admin/audit-logs?limit=5').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([dashData, noticeData, logData]) => {
        if (dashData) setStats(dashData);
        if (noticeData?.items) setNotices(noticeData.items.slice(0, 4));
        if (logData?.items) setLogs(logData.items);
      })
      .finally(() => setLoading(false));
  }, []);

  const overviewChartData = [
    { name: 'Students', count: stats?.totalStudents ?? 0 },
    { name: 'Parents', count: stats?.totalParents ?? 0 },
    { name: 'Classes', count: stats?.totalClasses ?? 0 },
    { name: 'Teachers', count: stats?.totalTeachers ?? 0 },
  ];

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        {/* Greeting Banner */}
        <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-800 p-6 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Welcome back, Administrator
            </h1>
            <p className="mt-1 text-sm text-indigo-100">
              Here is a live summary of your school&apos;s students, faculty, and fees.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/students">
              <Button variant="secondary" size="sm">
                <UserPlus className="h-4 w-4" />
                Add Student
              </Button>
            </Link>
            <Link href="/admin/fees">
              <Button variant="secondary" size="sm">
                <CreditCard className="h-4 w-4" />
                Fees
              </Button>
            </Link>
            <Link href="/admin/notices">
              <Button variant="secondary" size="sm">
                <Bell className="h-4 w-4" />
                Notices
              </Button>
            </Link>
          </div>
        </div>

        {/* Stat Cards */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Students"
              value={String(stats?.totalStudents ?? 0)}
              icon={GraduationCap}
              subtitle={`${stats?.totalClasses ?? 0} active classes`}
            />
            <StatCard
              title="Teachers"
              value={String(stats?.totalTeachers ?? 0)}
              icon={Users}
              subtitle={`${stats?.totalParents ?? 0} linked parents`}
            />
            <StatCard
              title="Fee Collection"
              value={formatINR(stats?.feeCollectionPaise)}
              icon={IndianRupee}
              subtitle="total captured"
            />
            <StatCard
              title="Pending Dues"
              value={formatINR(stats?.pendingDuesPaise)}
              icon={AlertCircle}
              subtitle="awaiting payment"
            />
          </div>
        )}

        {/* Charts + Notices */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>School Strength Overview</CardTitle>
              <CardDescription>Live counts of students, parents, classes, and teachers</CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overviewChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="var(--primary)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Notices</CardTitle>
                <Bell className="h-4 w-4 text-muted-foreground" />
              </div>
              <CardDescription>Latest school announcements</CardDescription>
            </CardHeader>
            <CardContent>
              {notices.length === 0 ? (
                <EmptyState title="No notices yet" />
              ) : (
                <ul className="space-y-3">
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

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest administrative audit events</CardDescription>
          </CardHeader>
          <CardContent>
            {logs.length === 0 ? (
              <EmptyState title="No recent activity" />
            ) : (
              <ul className="space-y-2.5">
                {logs.map((log) => (
                  <li
                    key={log._id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-3.5 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant="primary">{log.action}</Badge>
                      <span className="text-foreground">{log.entity}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {log.actorId?.loginId || 'System'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
