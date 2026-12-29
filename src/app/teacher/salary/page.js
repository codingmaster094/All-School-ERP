'use client';

import { Download } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Badge, Button, useToast } from '@/components/ui';
import { TEACHER_PAYSLIPS } from '@/services/teacherService';

export default function TeacherSalaryPage() {
  const { toast } = useToast();

  const columns = [
    { key: 'month', label: 'Month' },
    { key: 'gross', label: 'Gross Pay' },
    { key: 'deductions', label: 'Deductions' },
    { key: 'netPay', label: 'Net Pay' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge variant="success">{row.status}</Badge>,
    },
    {
      key: 'actions',
      label: 'Payslip',
      render: (row) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            toast({
              title: `Payslip downloaded (${row.month})`,
              variant: 'info',
            })
          }
        >
          <Download className="h-4 w-4" />
          Download
        </Button>
      ),
    },
  ];

  return (
    <AppShell role="teacher">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            My Salary
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View and download your monthly salary payslips
          </p>
        </div>

        <DataTable columns={columns} data={TEACHER_PAYSLIPS} />
      </div>
    </AppShell>
  );
}
