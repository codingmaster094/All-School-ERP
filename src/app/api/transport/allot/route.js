import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { allotStudentSchema } from '@/validations/operations';
import { allotStudentToRoute } from '@/server/services/transportService';

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin', 'staff']);
  if (errorResponse) return errorResponse;

  if (user.role === 'staff' && user.staffType !== 'transport') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = allotStudentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const result = await allotStudentToRoute({
    schoolId: user.schoolId,
    routeId: parsed.data.routeId,
    studentId: parsed.data.studentId,
  });
  if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result.route);
}
