import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';

export async function GET() {
  const { user, errorResponse } = await requireRole();
  if (errorResponse) return errorResponse;

  return NextResponse.json({
    userId: user._id.toString(),
    loginId: user.loginId,
    role: user.role,
    schoolId: user.schoolId.toString(),
    profileId: user.profileId ? user.profileId.toString() : null,
    staffType: user.staffType || null,
    mustChangePassword: Boolean(user.mustChangePassword),
    avatarUrl: user.avatarUrl || '',
  });
}
