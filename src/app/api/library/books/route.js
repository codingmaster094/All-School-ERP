import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { createBookSchema } from '@/validations/operations';
import { listBooks, createBook } from '@/server/services/libraryService';

export async function GET() {
  const { user, errorResponse } = await requireRole(['admin', 'teacher', 'student', 'parent', 'staff']);
  if (errorResponse) return errorResponse;

  const items = await listBooks({ schoolId: user.schoolId });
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
  const parsed = createBookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const created = await createBook({ schoolId: user.schoolId, data: parsed.data });
  return NextResponse.json(created, { status: 201 });
}
