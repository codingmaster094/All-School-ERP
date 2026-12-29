import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { issueBookSchema } from '@/validations/operations';
import { listBookIssues, issueBook } from '@/server/services/libraryService';

export async function GET() {
  const { user, errorResponse } = await requireRole(['admin', 'staff', 'student', 'parent']);
  if (errorResponse) return errorResponse;

  if (user.role === 'staff' && user.staffType !== 'librarian') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const items = await listBookIssues({ schoolId: user.schoolId, user });
  return NextResponse.json({ items });
}

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin', 'staff']);
  if (errorResponse) return errorResponse;

  if (user.role === 'staff' && user.staffType !== 'librarian') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = issueBookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const result = await issueBook({ schoolId: user.schoolId, data: parsed.data });
  if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result.issue, { status: 201 });
}
