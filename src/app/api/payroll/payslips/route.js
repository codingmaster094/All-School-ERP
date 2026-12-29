import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { generatePayslipsSchema } from '@/validations/payroll';
import { listPayslips, generateMonthlyPayslips } from '@/server/services/payrollService';

export async function GET(req) {
  const { user, errorResponse } = await requireRole(['admin', 'teacher', 'staff']);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const items = await listPayslips({
    schoolId: user.schoolId,
    user,
    month: searchParams.get('month') || undefined,
  });
  return NextResponse.json({ items });
}

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = generatePayslipsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const result = await generateMonthlyPayslips({
    schoolId: user.schoolId,
    actorId: user._id,
    month: parsed.data.month,
  });
  return NextResponse.json(result, { status: 201 });
}
