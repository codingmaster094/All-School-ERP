import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { listParents } from '@/server/services/parentService';

export async function GET(req) {
  const { user, errorResponse } = await requireRole(['admin', 'staff']);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const data = await listParents({
    schoolId: user.schoolId,
    search: searchParams.get('search') || '',
    status: searchParams.get('status') || undefined,
    page: Number(searchParams.get('page') || 1),
    limit: Number(searchParams.get('limit') || 20),
  });
  return NextResponse.json(data);
}
