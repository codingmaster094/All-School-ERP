import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { returnBook } from '@/server/services/libraryService';

export async function POST(req, { params }) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin', 'staff']);
  if (errorResponse) return errorResponse;

  if (user.role === 'staff' && user.staffType !== 'librarian') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await params;
  const result = await returnBook({ schoolId: user.schoolId, issueId: id });
  if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result.issue);
}
