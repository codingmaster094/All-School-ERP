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
import { STUDENT_PROFILE } from '@/services/portalService';
import { ProfileAvatarUpload } from '@/components/portal/ProfileAvatarUpload';

export default function StudentProfilePage() {
  return (
    <AppShell role="student">
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Profile
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your student profile details
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-lg">{STUDENT_PROFILE.name}</CardTitle>
                <CardDescription>
                  {STUDENT_PROFILE.id} • {STUDENT_PROFILE.className} - {STUDENT_PROFILE.section}
                </CardDescription>
              </div>
              <Badge variant="success">Active</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <ProfileAvatarUpload />
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="text-muted-foreground">Roll Number</dt>
                <dd className="font-medium text-foreground">{STUDENT_PROFILE.rollNo}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="text-muted-foreground">Parent / Guardian</dt>
                <dd className="font-medium text-foreground">{STUDENT_PROFILE.parentName}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="text-muted-foreground">Phone</dt>
                <dd className="font-medium text-foreground">{STUDENT_PROFILE.phone}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="text-muted-foreground">Date of Birth</dt>
                <dd className="font-medium text-foreground">{STUDENT_PROFILE.dob}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Address</dt>
                <dd className="font-medium text-foreground text-right">{STUDENT_PROFILE.address}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
