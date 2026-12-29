import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { feeStructureSchema } from '@/validations/fees';
import { listFeeStructures, createFeeStructureAndInvoices } from '@/server/services/feeService';

export async function GET() {
  const { user, errorResponse } = await requireRole(['admin', 'staff']);
  if (errorResponse) return errorResponse;

  const items = await listFeeStructures({ schoolId: user.schoolId });
  return NextResponse.json({ items });
}

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = feeStructureSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const result = await createFeeStructureAndInvoices({
    schoolId: user.schoolId,
    actorId: user._id,
    data: parsed.data,
  });
  return NextResponse.json(result, { status: 201 });
}
