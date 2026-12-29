import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { salaryStructureSchema } from '@/validations/payroll';
import { listSalaryStructures, upsertSalaryStructure } from '@/server/services/payrollService';

export async function GET() {
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const items = await listSalaryStructures({ schoolId: user.schoolId });
  return NextResponse.json({ items });
}

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = salaryStructureSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const structure = await upsertSalaryStructure({
    schoolId: user.schoolId,
    actorId: user._id,
    data: parsed.data,
  });
  return NextResponse.json(structure, { status: 201 });
}
