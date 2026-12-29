import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { applyLeaveSchema } from '@/validations/operations';
import { listLeaves, applyLeave } from '@/server/services/leaveService';

export async function GET() {
  const { user, errorResponse } = await requireRole(['admin', 'teacher', 'staff']);
  if (errorResponse) return errorResponse;

  const items = await listLeaves({ schoolId: user.schoolId, user });
  return NextResponse.json({ items });
}

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin', 'teacher', 'staff']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = applyLeaveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const result = await applyLeave({ schoolId: user.schoolId, userId: user._id, data: parsed.data });
  if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result.created, { status: 201 });
}
