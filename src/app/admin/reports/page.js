'use client';

import { useTranslations } from 'next-intl';
import { Download } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Button, useToast } from '@/components/ui';

const REPORT_CARDS = [
  { id: 'att', title: 'Attendance Summary', metric: '94.2% Avg', description: 'Monthly class-wise student & staff attendance summary.' },
  { id: 'fee', title: 'Fee Collection Summary', metric: '₹18,45,000', description: 'Term-wise fee collection, pending dues, and receipts.' },
  { id: 'aca', title: 'Results Summary', metric: '96.5% Pass', description: 'Exam-wise pass percentage and grade distribution.' },
];

export default function AdminReportsPage() {
  const t = useTranslations('adminModules.reports');
  const { toast } = useToast();

  return (
    <AppShell role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {REPORT_CARDS.map((rep) => (
            <Card key={rep.id}>
              <CardHeader>
                <CardTitle>{rep.title}</CardTitle>
                <CardDescription>{rep.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary">{rep.metric}</p>
              </CardContent>
              <CardFooter className="gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => toast({ title: `${rep.title} (${t('exported')})`, variant: 'success' })}
                >
                  <Download className="h-4 w-4" />
                  {t('exportCsv')}
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => toast({ title: `${rep.title} (${t('exported')})`, variant: 'success' })}
                >
                  <Download className="h-4 w-4" />
                  {t('exportPdf')}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
