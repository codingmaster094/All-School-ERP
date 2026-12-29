import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { timetableEntrySchema } from '@/validations/academic';
import { listTimetable, createTimetableEntry } from '@/server/services/timetableService';

export async function GET(req) {
  const { user, errorResponse } = await requireRole(['admin', 'teacher', 'student', 'parent']);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const items = await listTimetable({
    schoolId: user.schoolId,
    classId: searchParams.get('classId') || undefined,
    section: searchParams.get('section') || undefined,
    teacherId: user.role === 'teacher' ? user.profileId : searchParams.get('teacherId') || undefined,
  });
  return NextResponse.json({ items });
}

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = timetableEntrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const result = await createTimetableEntry({ schoolId: user.schoolId, data: parsed.data });
  if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result.created, { status: 201 });
}
