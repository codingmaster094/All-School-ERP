'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckCircle2, FileText } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Tabs, DataTable, Badge, Button, Modal, useToast } from '@/components/ui';
import { INITIAL_ADMIN_FEES } from '@/services/adminService';

const FEE_STRUCTURES = [
  { id: 'FS-01', className: 'Class 1 - 5', tuition: '₹9,000 / term', transport: '₹4,000 / term', total: '₹13,000' },
  { id: 'FS-02', className: 'Class 6 - 8', tuition: '₹10,500 / term', transport: '₹4,500 / term', total: '₹15,000' },
  { id: 'FS-03', className: 'Class 9 - 10', tuition: '₹12,500 / term', transport: '₹4,500 / term', total: '₹17,000' },
];

export default function AdminFeesPage() {
  const t = useTranslations('adminModules.fees');
  const { toast } = useToast();
  const [invoices, setInvoices] = useState(INITIAL_ADMIN_FEES);
  const [receipt, setReceipt] = useState(null);

  const handleCollect = (id) => {
    setInvoices((prev) => prev.map((f) => (f.id === id ? { ...f, status: 'Paid' } : f)));
    toast({ title: `${t('collected')} (${id})`, variant: 'success' });
  };

  const structureColumns = [
    { key: 'className', label: 'Class Group' },
    { key: 'tuition', label: 'Tuition Fee' },
    { key: 'transport', label: 'Transport Fee' },
    { key: 'total', label: 'Total / Term' },
  ];

  const invoiceColumns = [
    { key: 'id', label: 'Invoice ID' },
    { key: 'student', label: 'Student' },
    { key: 'title', label: 'Fee Title' },
    { key: 'amount', label: 'Amount' },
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
          <Button size="sm" onClick={() => handleCollect(row.id)}>
            <CheckCircle2 className="h-4 w-4" />
            {t('collect')}
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={() => setReceipt(row)}>
            <FileText className="h-4 w-4" />
            {t('viewReceipt')}
          </Button>
        ),
    },
  ];

  const pendingDues = invoices.filter((i) => i.status === 'Pending');
  const paidReceipts = invoices.filter((i) => i.status === 'Paid');

  const tabItems = [
    { value: 'invoices', label: t('invoicesTab'), content: <DataTable columns={invoiceColumns} data={invoices} /> },
    { value: 'dues', label: t('duesTab'), content: <DataTable columns={invoiceColumns} data={pendingDues} /> },
    { value: 'receipts', label: t('receiptsTab'), content: <DataTable columns={invoiceColumns} data={paidReceipts} /> },
    { value: 'structures', label: t('structuresTab'), content: <DataTable columns={structureColumns} data={FEE_STRUCTURES} /> },
  ];

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>

        <Tabs items={tabItems} defaultValue="invoices" />
      </div>

      <Modal open={Boolean(receipt)} onClose={() => setReceipt(null)} title={t('receiptTitle')}>
        {receipt && (
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-2 border-b border-border pb-2">
              <dt className="text-muted-foreground">Receipt / Invoice</dt>
              <dd className="font-semibold text-foreground">{receipt.id}</dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-border pb-2">
              <dt className="text-muted-foreground">Student</dt>
              <dd className="font-medium text-foreground">{receipt.student}</dd>
            </div>
            <div className="flex justify-between gap-2 border-b border-border pb-2">
              <dt className="text-muted-foreground">Fee</dt>
              <dd className="font-medium text-foreground">{receipt.title}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Amount Paid</dt>
              <dd className="font-bold text-success">{receipt.amount}</dd>
            </div>
          </dl>
        )}
      </Modal>
    </AppShell>
  );
}
