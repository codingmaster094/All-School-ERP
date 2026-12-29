import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { updatePayslipSchema } from '@/validations/payroll';
import { getPayslipById, updateOrFinalizePayslip } from '@/server/services/payrollService';

export async function GET(req, { params }) {
  const { user, errorResponse } = await requireRole(['admin', 'teacher', 'staff']);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const result = await getPayslipById({ schoolId: user.schoolId, user, payslipId: id });
  if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result.payslip);
}

export async function PATCH(req, { params }) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = updatePayslipSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const result = await updateOrFinalizePayslip({
    schoolId: user.schoolId,
    actorId: user._id,
    payslipId: id,
    data: parsed.data,
  });
  if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result.payslip);
}
