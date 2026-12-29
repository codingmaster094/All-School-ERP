'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckCircle2, FileText } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Badge, Button, Tabs, Modal, useToast } from '@/components/ui';
import { INITIAL_PAYROLL } from '@/services/adminService';

const SALARY_STRUCTURES = [
  { id: 'SS-01', role: 'Senior Teacher', basic: '₹45,000', hra: '₹9,000', allowances: '₹4,000', gross: '₹58,000' },
  { id: 'SS-02', role: 'Assistant Teacher', basic: '₹35,000', hra: '₹7,000', allowances: '₹3,000', gross: '₹45,000' },
  { id: 'SS-03', role: 'Admin / Support Staff', basic: '₹26,000', hra: '₹5,200', allowances: '₹3,800', gross: '₹35,000' },
];

export default function AdminPayrollPage() {
  const t = useTranslations('adminModules.payroll');
  const { toast } = useToast();
  const [payroll, setPayroll] = useState(INITIAL_PAYROLL);
  const [payslip, setPayslip] = useState(null);

  const handlePay = (id) => {
    setPayroll((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'Paid' } : p)));
    toast({ title: `${t('processed')} (${id})`, variant: 'success' });
  };

  const structureColumns = [
    { key: 'role', label: 'Role / Grade' },
    { key: 'basic', label: 'Basic' },
    { key: 'hra', label: 'HRA' },
    { key: 'allowances', label: 'Allowances' },
    { key: 'gross', label: 'Gross Pay' },
  ];

  const payslipColumns = [
    { key: 'name', label: 'Employee' },
    { key: 'role', label: 'Role' },
    { key: 'month', label: 'Month' },
    { key: 'netPay', label: 'Net Pay' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Paid' ? 'success' : 'warning'}>{row.status}</Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      render: (row) =>
        row.status === 'Pending' ? (
          <Button size="sm" onClick={() => handlePay(row.id)}>
            <CheckCircle2 className="h-4 w-4" />
            {t('process')}
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={() => setPayslip(row)}>
            <FileText className="h-4 w-4" />
            {t('viewPayslip')}
          </Button>
        ),
    },
  ];

  const tabItems = [
    { value: 'payslips', label: t('payslipsTab'), content: <DataTable columns={payslipColumns} data={payroll} /> },
    { value: 'structures', label: t('structuresTab'), content: <DataTable columns={structureColumns} data={SALARY_STRUCTURES} /> },
  ];

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>

        <Tabs items={tabItems} defaultValue="payslips" />
      </div>

      <Modal open={Boolean(payslip)} onClose={() => setPayslip(null)} title={t('viewPayslip')}>
        {payslip && (
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-2 border-b border-border pb-2">
              <dt className="text-muted-foreground">Employee</dt>
              <dd className="font-semibold text-foreground">{payslip.name}</dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-border pb-2">
              <dt className="text-muted-foreground">Role</dt>
              <dd className="font-medium text-foreground">{payslip.role}</dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-border pb-2">
              <dt className="text-muted-foreground">Month</dt>
              <dd className="font-medium text-foreground">{payslip.month}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Net Pay</dt>
              <dd className="font-bold text-success">{payslip.netPay}</dd>
            </div>
          </dl>
        )}
      </Modal>
    </AppShell>
  );
}
