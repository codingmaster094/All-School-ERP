'use client';

import { useTranslations } from 'next-intl';
import { AppShell } from './AppShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';

export function RoleShellPlaceholder({ role }) {
  const tRoles = useTranslations('roles');
  const tShell = useTranslations('shell');

  return (
    <AppShell role={role}>
      <Card>
        <CardHeader>
          <CardTitle>
            {tShell('placeholderTitle', { role: tRoles(role) })}
          </CardTitle>
          <CardDescription>{tShell('placeholderSubtitle')}</CardDescription>
        </CardHeader>
        <CardContent />
      </Card>
    </AppShell>
  );
}
