'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckCircle2, FileText } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Badge, Button, Tabs, Modal, useToast } from '@/components/ui';

function fmtINR(paise) {
  return `₹${Math.round((paise || 0) / 100).toLocaleString('en-IN')}`;
}

export default function AdminPayrollPage() {
  const t = useTranslations('adminModules.payroll');
  const { toast } = useToast();
  const [payroll, setPayroll] = useState([]);
  const [structures, setStructures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payslip, setPayslip] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/payroll/payslips').then((r) => (r.ok ? r.json() : { items: [] })),
      fetch('/api/payroll/structures').then((r) => (r.ok ? r.json() : { items: [] })),
    ])
      .then(([pData, sData]) => {
        if (Array.isArray(pData.items)) {
          setPayroll(
            pData.items.map((p) => ({
              id: p._id,
              name: p.employeeId?.name || '-',
              role: p.employeeId?.type || '-',
              month: p.month,
              netPay: fmtINR(p.netPaise),
              status: p.status,
            }))
          );
        }
        if (Array.isArray(sData.items)) {
          setStructures(
            sData.items.map((s) => ({
              id: s._id,
              role: s.employeeId?.name || '-',
              basic: fmtINR(s.basicPaise),
              hra: fmtINR(s.hraPaise),
              allowances: fmtINR(s.allowancesPaise),
              gross: fmtINR(s.basicPaise + s.hraPaise + s.allowancesPaise),
            }))
          );
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleFinalize = async (id) => {
    const res = await fetch(`/api/payroll/payslips/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'finalized' }),
    });
    if (res.ok) {
      setPayroll((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'finalized' } : p)));
      toast({ title: `${t('processed')} (${id})`, variant: 'success' });
    }
  };

  const structureColumns = [
    { key: 'role', label: 'Employee' },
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
        <Badge variant={row.status === 'finalized' ? 'success' : 'warning'}>{row.status}</Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      render: (row) =>
        row.status === 'draft' ? (
          <Button size="sm" onClick={() => handleFinalize(row.id)}>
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
    { value: 'payslips', label: t('payslipsTab'), content: <DataTable columns={payslipColumns} data={payroll} loading={loading} /> },
    { value: 'structures', label: t('structuresTab'), content: <DataTable columns={structureColumns} data={structures} loading={loading} /> },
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
