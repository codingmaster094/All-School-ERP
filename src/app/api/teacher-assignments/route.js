import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { teacherAssignmentSchema } from '@/validations/core';
import { listTeacherAssignments, createTeacherAssignment } from '@/server/services/teacherAssignmentService';

export async function GET(req) {
  const { user, errorResponse } = await requireRole(['admin', 'teacher']);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const teacherId = user.role === 'teacher' ? user.profileId : searchParams.get('teacherId') || undefined;
  const data = await listTeacherAssignments({
    schoolId: user.schoolId,
    teacherId,
    academicYearId: searchParams.get('academicYearId') || undefined,
    page: Number(searchParams.get('page') || 1),
    limit: Number(searchParams.get('limit') || 20),
  });
  return NextResponse.json(data);
}

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = teacherAssignmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const created = await createTeacherAssignment(user.schoolId, parsed.data);
  return NextResponse.json(created, { status: 201 });
}
