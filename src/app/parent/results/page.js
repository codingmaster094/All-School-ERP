'use client';

import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Badge, Button, Modal } from '@/components/ui';
import { ChildSwitcher } from '@/components/portal/ChildSwitcher';
import { PARENT_CHILDREN } from '@/services/portalService';

export default function ParentResultsPage() {
  const [childId, setChildId] = useState(PARENT_CHILDREN[0].id);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportCard, setReportCard] = useState(null);

  useEffect(() => {
    fetch('/api/exams')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (Array.isArray(data.items)) {
          setExams(data.items.map((e) => ({ ...e, id: e._id })));
        }
      })
      .finally(() => setLoading(false));
  }, [childId]);

  const openReportCard = async (examId) => {
    const res = await fetch(`/api/exams/report-card?examId=${examId}`);
    if (res.ok) {
      const data = await res.json();
      setReportCard(data);
    }
  };

  const columns = [
    { key: 'name', label: 'Exam' },
    { key: 'classes', label: 'Classes' },
    { key: 'startDate', label: 'Start Date' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge variant="success">{row.status}</Badge>,
    },
    {
      key: 'actions',
      label: 'Report Card',
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => openReportCard(row.id)}>
          <FileText className="h-4 w-4" />
          View Report Card
        </Button>
      ),
    },
  ];

  return (
    <AppShell role="parent">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Exams & Results
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Published exam results and printable report cards
            </p>
          </div>
          <ChildSwitcher value={childId} onChange={setChildId} />
        </div>

        <DataTable columns={columns} data={exams} loading={loading} emptyTitle="No published exam results yet" />
      </div>

      <Modal open={Boolean(reportCard)} onClose={() => setReportCard(null)} title="Student Report Card">
        {reportCard && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="font-semibold text-foreground">{reportCard.exam?.name}</span>
              <Badge variant="success">Grade: {reportCard.grade}</Badge>
            </div>
            <div className="space-y-2">
              {(reportCard.marks || []).map((m) => (
                <div key={m._id} className="flex justify-between gap-2">
                  <span className="text-muted-foreground">{m.subjectId?.name || 'Subject'}</span>
                  <span className="font-medium text-foreground">
                    {m.isAbsent ? 'Absent' : `${m.obtainedMarks} / ${m.maxMarks}`}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between border-t border-border pt-2 font-bold">
              <span>Total: {reportCard.totalObtained} / {reportCard.totalMax}</span>
              <span className="text-primary">{reportCard.percentage}%</span>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
