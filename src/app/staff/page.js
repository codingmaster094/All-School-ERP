'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarCheck, Wallet, Bell, ArrowRight } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StatCard, Card, CardHeader, CardTitle, CardDescription, CardContent, Button } from '@/components/ui';
import { useStaffType } from '@/components/staff/StaffTypeContext';
import { STAFF_MODULE_NAV } from '@/config/navigation';

const MODULE_DESCRIPTIONS = {
  accountant: 'Collect student fees and manage receipts.',
  librarian: 'Issue and return library books.',
  receptionist: 'Log front-office admission enquiries.',
  transport: 'Monitor school bus routes and schedules.',
};

export default function StaffDashboardPage() {
  const router = useRouter();
  const { staffType } = useStaffType();
  const moduleItem = STAFF_MODULE_NAV[staffType];
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setStats(data);
      })
      .catch(() => {});
  }, []);

  return (
    <AppShell role="staff">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Staff Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Overview of your attendance, salary, and assigned module
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard title="My Attendance" value="Active" icon={CalendarCheck} subtitle="current month" />
          <StatCard title="Finalized Payslips" value={String(stats?.finalizedPayslips ?? 0)} icon={Wallet} subtitle="available to view" />
          <StatCard title="Active Notices" value={String(stats?.activeNotices ?? 0)} icon={Bell} subtitle="school circulars" />
        </div>

        {moduleItem && (
          <Card>
            <CardHeader>
              <CardTitle className="capitalize">{staffType} Module</CardTitle>
              <CardDescription>{MODULE_DESCRIPTIONS[staffType]}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => router.push(moduleItem.href)}>
                Open Module
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
