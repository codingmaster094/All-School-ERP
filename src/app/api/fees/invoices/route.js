import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { listInvoices } from '@/server/services/feeService';

export async function GET(req) {
  const { user, errorResponse } = await requireRole(['admin', 'staff', 'student', 'parent']);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const items = await listInvoices({
    schoolId: user.schoolId,
    user,
    status: searchParams.get('status') || undefined,
  });
  return NextResponse.json({ items });
}
