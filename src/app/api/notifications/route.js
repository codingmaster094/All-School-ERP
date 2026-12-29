import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { listNotifications } from '@/server/services/noticeService';

export async function GET() {
  const { user, errorResponse } = await requireRole(['admin', 'teacher', 'student', 'parent', 'staff']);
  if (errorResponse) return errorResponse;

  const items = await listNotifications({ schoolId: user.schoolId, userId: user._id });
  return NextResponse.json({ items });
}
