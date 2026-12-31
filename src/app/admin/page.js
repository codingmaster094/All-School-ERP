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
  CalendarCheck,
  ClipboardList,
  ArrowRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { AppShell } from '@/components/layout/AppShell';
import { UpcomingEventsWidget } from '@/components/dashboard/UpcomingEventsWidget';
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
            <Link href="/admin/students?action=add">
              <Button variant="secondary" size="sm">
                <UserPlus className="h-4 w-4" />
                Add Student
              </Button>
            </Link>
            <Link href="/admin/attendance">
              <Button variant="secondary" size="sm">
                <CalendarCheck className="h-4 w-4" />
                Mark Attendance
              </Button>
            </Link>
            <Link href="/admin/fees">
              <Button variant="secondary" size="sm">
                <CreditCard className="h-4 w-4" />
                Collect Fee
              </Button>
            </Link>
            <Link href="/admin/notices">
              <Button variant="secondary" size="sm">
                <Bell className="h-4 w-4" />
                Add Notice
              </Button>
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              title="Total Students"
              value={String(stats?.totalStudents ?? 0)}
              icon={GraduationCap}
              subtitle={`${stats?.totalClasses ?? 0} active classes • ${stats?.totalParents ?? 0} parents`}
            />
            <StatCard
              title="Today's Student Attendance"
              value={`${stats?.todayAttendancePct ?? 0}%`}
              icon={CalendarCheck}
              subtitle={`${stats?.studentAttendance?.present ?? 0} present • ${stats?.studentAttendance?.absent ?? 0} absent`}
            />
            <StatCard
              title="Teacher / Staff Today"
              value={`${stats?.employeeAttendance?.present ?? 0} Present`}
              icon={Users}
              subtitle={`${stats?.employeeAttendance?.absent ?? 0} absent • ${stats?.employeeAttendance?.leave ?? 0} on leave`}
            />
            <StatCard
              title="Today's Fee Collection"
              value={formatINR(stats?.todayFeeCollectionPaise)}
              icon={IndianRupee}
              subtitle="captured today"
            />
            <StatCard
              title="This Month's Collection"
              value={formatINR(stats?.monthFeeCollectionPaise)}
              icon={CreditCard}
              subtitle="current month total"
            />
            <StatCard
              title="Pending & Overdue Dues"
              value={formatINR(stats?.pendingDuesPaise)}
              icon={AlertCircle}
              subtitle={`Overdue: ${formatINR(stats?.overdueDuesPaise)}`}
            />
          </div>
        )}

        {/* Attendance Widget + Pending Actions */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Today&apos;s Attendance Status</CardTitle>
                <CalendarCheck className="h-4 w-4 text-muted-foreground" />
              </div>
              <CardDescription>Student &amp; staff breakdown and unmarked classes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg border border-border bg-muted/30 p-3">
                  <p className="text-xs text-muted-foreground">Present</p>
                  <p className="mt-1 text-lg font-bold text-emerald-600 dark:text-emerald-400">
                    {stats?.studentAttendance?.present ?? 0}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-muted/30 p-3">
                  <p className="text-xs text-muted-foreground">Absent</p>
                  <p className="mt-1 text-lg font-bold text-rose-600 dark:text-rose-400">
                    {stats?.studentAttendance?.absent ?? 0}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-muted/30 p-3">
                  <p className="text-xs text-muted-foreground">On Leave</p>
                  <p className="mt-1 text-lg font-bold text-amber-600 dark:text-amber-400">
                    {stats?.studentAttendance?.leave ?? 0}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Unmarked Classes ({stats?.unmarkedClasses?.length ?? 0})
                </p>
                {!stats?.unmarkedClasses?.length ? (
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-emerald-500/5 px-3 py-2.5 text-sm text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    All active classes have marked attendance today.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {stats.unmarkedClasses.map((cls) => (
                      <Link
                        key={cls._id}
                        href={`/admin/attendance?classId=${cls._id}`}
                        className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-900/60"
                      >
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        {cls.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Pending Actions</CardTitle>
                <ClipboardList className="h-4 w-4 text-muted-foreground" />
              </div>
              <CardDescription>Items requiring immediate attention</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border">
                {[
                  {
                    label: 'Leave Approvals',
                    count: stats?.pendingActions?.leaveApprovals ?? 0,
                    href: '/admin/leave?status=Pending',
                  },
                  {
                    label: 'Unmarked Attendance Classes',
                    count: stats?.pendingActions?.unmarkedAttendance ?? 0,
                    href: '/admin/attendance?filter=unmarked',
                  },
                  {
                    label: 'Overdue Fee Invoices',
                    count: stats?.pendingActions?.overdueFees ?? 0,
                    href: '/admin/fees?status=Overdue',
                  },
                  {
                    label: 'Admission Applications',
                    count: stats?.pendingActions?.admissionApplications ?? 0,
                    href: '/admin/admissions?status=Pending',
                  },
                ].map((item) => (
                  <li key={item.label} className="py-2.5 first:pt-0 last:pb-0">
                    <Link
                      href={item.href}
                      className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-muted/50"
                    >
                      <span className="font-medium text-foreground">{item.label}</span>
                      <span className="inline-flex items-center gap-2">
                        <Badge variant={item.count > 0 ? 'warning' : 'default'}>
                          {item.count}
                        </Badge>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* 30-Day Attendance Trend + Today's Events & Notices */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>30-Day Attendance Trend</CardTitle>
              <CardDescription>Daily student present vs absent counts over the last 30 days</CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              {!stats?.attendanceTrend?.length ? (
                <EmptyState title="No attendance records in the last 30 days" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.attendanceTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={12} allowDecimals={false} />
                    <Tooltip />
                    <Line type="monotone" dataKey="present" name="Present" stroke="#10b981" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="absent" name="Absent" stroke="#ef4444" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              )}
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
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-foreground">{n.title}</p>
                        {n.publishDate === stats?.today && (
                          <Badge variant="primary">Today</Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{n.publishDate}</p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Month-wise Fee Collection + Class-wise Strength */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Month-wise Fee Collection (INR)</CardTitle>
              <CardDescription>Captured fee payments over the last 6 months</CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              {!stats?.monthlyFeeCollection?.length ? (
                <EmptyState title="No fee payments recorded yet" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.monthlyFeeCollection}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="amount" name="Collected (INR)" fill="var(--primary)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Class-wise Student Strength</CardTitle>
              <CardDescription>Active enrollments per class</CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              {!stats?.classStrength?.length ? (
                <EmptyState title="No active class enrollments" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.classStrength}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={12} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="students" name="Students" fill="#6366f1" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Today's Events, Exams & Teacher Substitutes */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Today&apos;s Exams &amp; Events</CardTitle>
              <CardDescription>Scheduled exams and school events for today</CardDescription>
            </CardHeader>
            <CardContent>
              {!stats?.todayExams?.length ? (
                <EmptyState title="No exams or events scheduled for today" />
              ) : (
                <ul className="space-y-2.5">
                  {stats.todayExams.map((ex) => (
                    <li key={ex._id} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                      <div>
                        <p className="font-semibold text-foreground">{ex.name}</p>
                        <p className="text-xs text-muted-foreground">{ex.type || 'Exam'}</p>
                      </div>
                      <Badge variant="primary">Today</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Teachers Needing Substitutes</CardTitle>
              <CardDescription>Absent/on-leave teachers with scheduled periods today</CardDescription>
            </CardHeader>
            <CardContent>
              {!stats?.todaySubstitutes?.length ? (
                <EmptyState title="No substitute teachers needed today" />
              ) : (
                <ul className="space-y-2.5">
                  {stats.todaySubstitutes.map((sub) => (
                    <li key={sub._id} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                      <div>
                        <p className="font-semibold text-foreground">
                          {sub.teacherId?.name || 'Teacher'} ({sub.subjectName || 'Subject'})
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Period {sub.period} • {sub.classId?.name} {sub.classId?.section || ''}
                        </p>
                      </div>
                      <Badge variant="warning">Needs Sub</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Phase 3: Module Widgets */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Admission Funnel</CardTitle>
              <CardDescription>Enquiry to admitted student pipeline</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Enquiry', value: stats?.admissionFunnel?.enquiry ?? 0 },
                  { label: 'Application', value: stats?.admissionFunnel?.application ?? 0 },
                  { label: 'Approved', value: stats?.admissionFunnel?.approved ?? 0 },
                  { label: 'Admitted', value: stats?.admissionFunnel?.admitted ?? 0 },
                ].map((stage) => (
                  <div key={stage.label} className="rounded-lg border border-border bg-muted/30 p-3 text-center">
                    <p className="text-xs text-muted-foreground">{stage.label}</p>
                    <p className="mt-1 text-xl font-bold text-foreground">{stage.value}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Upcoming Exams &amp; Results</CardTitle>
                <Badge variant={(stats?.pendingResultEntryCount ?? 0) > 0 ? 'warning' : 'default'}>
                  {stats?.pendingResultEntryCount ?? 0} Pending Result Entry
                </Badge>
              </div>
              <CardDescription>Scheduled upcoming examinations</CardDescription>
            </CardHeader>
            <CardContent>
              {!stats?.upcomingExams?.length ? (
                <EmptyState title="No upcoming exams scheduled" />
              ) : (
                <ul className="space-y-2">
                  {stats.upcomingExams.map((ex) => (
                    <li key={ex._id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm">
                      <div>
                        <p className="font-medium text-foreground">{ex.name}</p>
                        <p className="text-xs text-muted-foreground">{ex.startDate}</p>
                      </div>
                      <Badge variant="primary">{ex.status || 'Scheduled'}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Today&apos;s Birthdays</CardTitle>
              <CardDescription>Students and staff celebrating today</CardDescription>
            </CardHeader>
            <CardContent>
              {!stats?.birthdays?.students?.length && !stats?.birthdays?.staff?.length ? (
                <EmptyState title="No birthdays today" />
              ) : (
                <ul className="space-y-2 text-sm">
                  {(stats?.birthdays?.students || []).map((s) => (
                    <li key={s._id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                      <span className="font-medium text-foreground">{s.name}</span>
                      <Badge variant="primary">Student</Badge>
                    </li>
                  ))}
                  {(stats?.birthdays?.staff || []).map((e) => (
                    <li key={e._id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                      <span className="font-medium text-foreground">{e.name}</span>
                      <Badge variant="success">Staff</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Operations Summary</CardTitle>
              <CardDescription>Transport, library, and payroll status</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border text-sm">
                <li className="flex items-center justify-between py-2.5 first:pt-0">
                  <Link href="/admin/transport" className="font-medium text-foreground hover:underline">
                    Active Transport Routes
                  </Link>
                  <Badge variant="primary">{stats?.operations?.activeRoutesCount ?? 0}</Badge>
                </li>
                <li className="flex items-center justify-between py-2.5">
                  <Link href="/admin/library" className="font-medium text-foreground hover:underline">
                    Overdue Library Books
                  </Link>
                  <Badge variant={(stats?.operations?.overdueBooksCount ?? 0) > 0 ? 'warning' : 'default'}>
                    {stats?.operations?.overdueBooksCount ?? 0}
                  </Badge>
                </li>
                <li className="flex items-center justify-between py-2.5 last:pb-0">
                  <Link href="/admin/payroll" className="font-medium text-foreground hover:underline">
                    Draft Payslips (Payroll Due)
                  </Link>
                  <Badge variant={(stats?.operations?.payrollDueCount ?? 0) > 0 ? 'warning' : 'default'}>
                    {stats?.operations?.payrollDueCount ?? 0}
                  </Badge>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Events + Calendar */}
        <UpcomingEventsWidget role="admin" />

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
              <ul className="divide-y divide-border">
                {logs.map((log) => (
                  <li
                    key={log._id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Badge
                        variant={
                          log.action === 'CREATE' || log.action === 'APPROVE' || log.action === 'PUBLISH'
                            ? 'success'
                            : 'primary'
                        }
                      >
                        {log.action}
                      </Badge>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {log.details?.summary || `${log.action} ${log.entity}`}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {log.entity} • by {log.actorId?.loginId || 'System'}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {log.createdAt
                        ? new Date(log.createdAt).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })
                        : ''}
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
