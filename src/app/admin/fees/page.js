'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckCircle2, FileText } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Tabs, DataTable, Badge, Button, Modal, useToast } from '@/components/ui';

export default function AdminFeesPage() {
  const t = useTranslations('adminModules.fees');
  const { toast } = useToast();
  const [invoices, setInvoices] = useState([]);
  const [structures, setStructures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/fees/invoices').then((r) => (r.ok ? r.json() : { items: [] })),
      fetch('/api/fees/structures').then((r) => (r.ok ? r.json() : { items: [] })),
    ])
      .then(([invData, strData]) => {
        if (Array.isArray(invData.items)) {
          setInvoices(
            invData.items.map((i) => ({
              id: i._id,
              invoiceNumber: i.invoiceNumber,
              student: i.studentId?.name || '-',
              title: i.title,
              amount: `₹${Math.round((i.amountPaise || 0) / 100).toLocaleString('en-IN')}`,
              status: i.status,
            }))
          );
        }
        if (Array.isArray(strData.items)) {
          setStructures(
            strData.items.map((s) => ({
              id: s._id,
              className: s.classId?.name || '-',
              title: s.title,
              amount: `₹${Math.round((s.amountPaise || 0) / 100).toLocaleString('en-IN')}`,
              dueDate: s.dueDate,
            }))
          );
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleCollect = async (id) => {
    const res = await fetch('/api/fees/collect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invoiceId: id, method: 'cash' }),
    });
    if (res.ok) {
      setInvoices((prev) => prev.map((f) => (f.id === id ? { ...f, status: 'Paid' } : f)));
      toast({ title: t('collected'), variant: 'success' });
    }
  };

  const structureColumns = [
    { key: 'className', label: 'Class' },
    { key: 'title', label: 'Fee Title' },
    { key: 'amount', label: 'Amount' },
    { key: 'dueDate', label: 'Due Date' },
  ];

  const invoiceColumns = [
    { key: 'invoiceNumber', label: 'Invoice ID' },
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
    { value: 'invoices', label: t('invoicesTab'), content: <DataTable columns={invoiceColumns} data={invoices} loading={loading} /> },
    { value: 'dues', label: t('duesTab'), content: <DataTable columns={invoiceColumns} data={pendingDues} loading={loading} /> },
    { value: 'receipts', label: t('receiptsTab'), content: <DataTable columns={invoiceColumns} data={paidReceipts} loading={loading} /> },
    { value: 'structures', label: t('structuresTab'), content: <DataTable columns={structureColumns} data={structures} loading={loading} /> },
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
              <dt className="text-muted-foreground">Invoice</dt>
              <dd className="font-semibold text-foreground">{receipt.invoiceNumber}</dd>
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
