import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { reviewLeaveSchema } from '@/validations/operations';
import { reviewLeave } from '@/server/services/leaveService';

export async function PATCH(req, { params }) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = reviewLeaveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const result = await reviewLeave({
    schoolId: user.schoolId,
    reviewerId: user._id,
    leaveId: id,
    status: parsed.data.status,
  });
  if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result.leave);
}
