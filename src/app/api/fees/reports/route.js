import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { getFeeReports } from '@/server/services/feeService';

export async function GET() {
  const { user, errorResponse } = await requireRole(['admin', 'staff']);
  if (errorResponse) return errorResponse;

  const report = await getFeeReports({ schoolId: user.schoolId });
  return NextResponse.json(report);
}
