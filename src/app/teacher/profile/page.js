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
import { TEACHER_PROFILE } from '@/services/teacherService';
import { ProfileAvatarUpload } from '@/components/portal/ProfileAvatarUpload';

export default function TeacherProfilePage() {
  return (
    <AppShell role="teacher">
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Profile
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your personal and employment details
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-lg">{TEACHER_PROFILE.name}</CardTitle>
                <CardDescription>
                  {TEACHER_PROFILE.id} • {TEACHER_PROFILE.subject}
                </CardDescription>
              </div>
              <Badge variant="success">Active</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <ProfileAvatarUpload />
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="text-muted-foreground">Qualification</dt>
                <dd className="font-medium text-foreground text-right">
                  {TEACHER_PROFILE.qualification}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="text-muted-foreground">Assigned Classes</dt>
                <dd className="font-medium text-foreground text-right">
                  {TEACHER_PROFILE.assignedClasses}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="text-muted-foreground">Phone</dt>
                <dd className="font-medium text-foreground text-right">
                  {TEACHER_PROFILE.phone}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="text-muted-foreground">Email</dt>
                <dd className="font-medium text-foreground text-right">
                  {TEACHER_PROFILE.email}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Joining Date</dt>
                <dd className="font-medium text-foreground text-right">
                  {TEACHER_PROFILE.joiningDate}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
