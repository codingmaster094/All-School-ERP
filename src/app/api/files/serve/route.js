import { NextResponse } from 'next/server';
import { get } from '@vercel/blob';
import { requireRole } from '@/lib/permissions';

export async function GET(req) {
  const { user, errorResponse } = await requireRole(['admin', 'teacher', 'student', 'parent', 'staff']);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const pathname = searchParams.get('pathname');
  if (!pathname || !pathname.startsWith(`schools/${user.schoolId}/`)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const result = await get(pathname, { access: 'private' });
  if (!result || result.statusCode !== 200) {
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }

  return new NextResponse(result.stream, {
    headers: {
      'Content-Type': result.blob.contentType || 'application/octet-stream',
    },
  });
}
