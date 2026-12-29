'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { AppShell } from '@/components/layout/AppShell';
import { Tabs, DataTable, Badge, Card, CardContent, Input, Select } from '@/components/ui';

const STUDENT_ATTENDANCE = [
  { id: 'STU-1001', name: 'Aarav Sharma', className: 'Class 10 - A', date: '2026-12-29', status: 'Present' },
  { id: 'STU-1002', name: 'Priya Patel', className: 'Class 10 - A', date: '2026-12-29', status: 'Present' },
  { id: 'STU-1003', name: 'Rohan Deshmukh', className: 'Class 9 - B', date: '2026-12-29', status: 'Absent' },
  { id: 'STU-1005', name: 'Kabir Mehta', className: 'Class 10 - B', date: '2026-12-29', status: 'Late' },
];

const EMPLOYEE_ATTENDANCE = [
  { id: 'TCH-101', name: 'Meera Iyer', role: 'Teacher', date: '2026-12-29', status: 'Present' },
  { id: 'TCH-103', name: 'Kavita Desai', role: 'Teacher', date: '2026-12-29', status: 'Absent' },
  { id: 'STF-201', name: 'Ramesh Yadav', role: 'Staff', date: '2026-12-29', status: 'Present' },
];

const MONTHLY_REPORT = [
  { id: 'MR-10A', group: 'Class 10 - A', workingDays: 22, present: 920, absent: 44, rate: '95.4%' },
  { id: 'MR-10B', group: 'Class 10 - B', workingDays: 22, present: 858, absent: 66, rate: '92.8%' },
  { id: 'MR-EMP', group: 'Teachers & Staff', workingDays: 22, present: 638, absent: 22, rate: '96.6%' },
];

export default function AdminAttendancePage() {
  const t = useTranslations('adminModules.attendance');
  const [date, setDate] = useState('2026-12-29');
  const [classFilter, setClassFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const filteredStudents = useMemo(() => {
    return STUDENT_ATTENDANCE.filter((s) => !classFilter || s.className === classFilter);
  }, [classFilter]);

  const filteredEmployees = useMemo(() => {
    return EMPLOYEE_ATTENDANCE.filter((e) => !roleFilter || e.role === roleFilter);
  }, [roleFilter]);

  const studentColumns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'className', label: t('classFilter') },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Present' ? 'success' : row.status === 'Late' ? 'warning' : 'danger'}>
          {row.status}
        </Badge>
      ),
    },
  ];

  const employeeColumns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'role', label: t('roleFilter') },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Present' ? 'success' : 'danger'}>
          {row.status}
        </Badge>
      ),
    },
  ];

  const reportColumns = [
    { key: 'group', label: 'Group' },
    { key: 'workingDays', label: 'Working Days' },
    { key: 'present', label: t('present') },
    { key: 'absent', label: t('absent') },
    {
      key: 'rate',
      label: t('rate'),
      render: (row) => <Badge variant="success">{row.rate}</Badge>,
    },
  ];

  const tabItems = [
    {
      value: 'students',
      label: t('studentsTab'),
      content: (
        <div className="space-y-4">
          <Card>
            <CardContent className="pt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input label={t('date')} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              <Select
                label={t('classFilter')}
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                options={[
                  { value: '', label: t('allClasses') },
                  { value: 'Class 10 - A', label: 'Class 10 - A' },
                  { value: 'Class 10 - B', label: 'Class 10 - B' },
                  { value: 'Class 9 - B', label: 'Class 9 - B' },
                ]}
              />
            </CardContent>
          </Card>
          <DataTable columns={studentColumns} data={filteredStudents} />
        </div>
      ),
    },
    {
      value: 'employees',
      label: t('employeesTab'),
      content: (
        <div className="space-y-4">
          <Card>
            <CardContent className="pt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input label={t('date')} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              <Select
                label={t('roleFilter')}
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                options={[
                  { value: '', label: t('allRoles') },
                  { value: 'Teacher', label: 'Teacher' },
                  { value: 'Staff', label: 'Staff' },
                ]}
              />
            </CardContent>
          </Card>
          <DataTable columns={employeeColumns} data={filteredEmployees} />
        </div>
      ),
    },
    {
      value: 'report',
      label: t('reportTab'),
      content: <DataTable columns={reportColumns} data={MONTHLY_REPORT} />,
    },
  ];

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>

        <Tabs items={tabItems} defaultValue="students" />
      </div>
    </AppShell>
  );
}
