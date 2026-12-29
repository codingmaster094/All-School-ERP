import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { AuditLog } from '@/models/AuditLog';

export async function GET(req) {
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const limit = Math.min(100, Number(searchParams.get('limit') || 50));

  const items = await AuditLog.find({ schoolId: user.schoolId })
    .populate('actorId', 'loginId role')
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  return NextResponse.json({ items });
}
