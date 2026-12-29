import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { marksEntrySchema } from '@/validations/exams';
import { enterMarks } from '@/server/services/examService';

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin', 'teacher']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = marksEntrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const result = await enterMarks({ schoolId: user.schoolId, user, data: parsed.data });
  if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result);
}
