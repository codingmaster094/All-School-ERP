'use client';

import { AppShell } from '@/components/layout/AppShell';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
} from '@/components/ui';
import { PARENT_PROFILE, PARENT_CHILDREN } from '@/services/portalService';
import { ProfileAvatarUpload } from '@/components/portal/ProfileAvatarUpload';

export default function ParentProfilePage() {
  return (
    <AppShell role="parent">
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Profile
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Parent account and linked children
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-lg">{PARENT_PROFILE.name}</CardTitle>
                <CardDescription>{PARENT_PROFILE.id}</CardDescription>
              </div>
              <Badge variant="success">Active</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <ProfileAvatarUpload />
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="text-muted-foreground">Phone</dt>
                <dd className="font-medium text-foreground">{PARENT_PROFILE.phone}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="text-muted-foreground">Email</dt>
                <dd className="font-medium text-foreground">{PARENT_PROFILE.email}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="text-muted-foreground">Address</dt>
                <dd className="font-medium text-foreground text-right">{PARENT_PROFILE.address}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Linked Children</dt>
                <dd className="font-medium text-foreground text-right">
                  {PARENT_CHILDREN.map((c) => `${c.name} (${c.className})`).join(', ')}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
