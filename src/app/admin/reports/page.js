'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Download } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Button } from '@/components/ui';

export default function AdminReportsPage() {
  const t = useTranslations('adminModules.reports');
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    fetch('/api/reports')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setSummary(data);
      })
      .catch(() => {});
  }, []);

  const cards = [
    {
      id: 'attendance',
      title: 'Attendance Summary',
      metric: summary?.attendanceRate ?? '0%',
      description: 'Class-wise student attendance rate across the school.',
    },
    {
      id: 'fees',
      title: 'Fee Collection Summary',
      metric: `₹${Math.round((summary?.feeCollectedPaise || 0) / 100).toLocaleString('en-IN')}`,
      description: 'Captured fee payments across all terms.',
    },
    {
      id: 'exams',
      title: 'Published Exams',
      metric: String(summary?.publishedExams ?? 0),
      description: 'Total exams with published results.',
    },
  ];

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {cards.map((rep) => (
            <Card key={rep.id}>
              <CardHeader>
                <CardTitle>{rep.title}</CardTitle>
                <CardDescription>{rep.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary">{rep.metric}</p>
              </CardContent>
              <CardFooter className="gap-2">
                <a href={`/api/reports?type=${rep.id}&format=csv`} className="flex-1">
                  <Button variant="outline" className="w-full">
                    <Download className="h-4 w-4" />
                    {t('exportCsv')}
                  </Button>
                </a>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
