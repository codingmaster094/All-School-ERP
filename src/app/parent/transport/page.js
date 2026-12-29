'use client';

import { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
} from '@/components/ui';
import { ChildSwitcher } from '@/components/portal/ChildSwitcher';
import { TRANSPORT_INFO, PARENT_CHILDREN } from '@/services/portalService';

export default function ParentTransportPage() {
  const [childId, setChildId] = useState(PARENT_CHILDREN[0].id);

  return (
    <AppShell role="parent">
      <div className="space-y-6 max-w-2xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Transport
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Bus route and pickup/drop details
            </p>
          </div>
          <ChildSwitcher value={childId} onChange={setChildId} />
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle>{TRANSPORT_INFO.route}</CardTitle>
                <CardDescription>Bus #{TRANSPORT_INFO.busNumber}</CardDescription>
              </div>
              <Badge variant="success">Active</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="text-muted-foreground">Driver Name</dt>
                <dd className="font-medium text-foreground">{TRANSPORT_INFO.driverName}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="text-muted-foreground">Driver Phone</dt>
                <dd className="font-medium text-foreground">{TRANSPORT_INFO.driverPhone}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="text-muted-foreground">Pickup Stop</dt>
                <dd className="font-medium text-foreground">{TRANSPORT_INFO.pickupStop}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="text-muted-foreground">Pickup Time</dt>
                <dd className="font-medium text-foreground">{TRANSPORT_INFO.pickupTime}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Drop Time</dt>
                <dd className="font-medium text-foreground">{TRANSPORT_INFO.dropTime}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
