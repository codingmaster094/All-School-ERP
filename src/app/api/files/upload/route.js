import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin', 'teacher', 'staff']);
  if (errorResponse) return errorResponse;

  const formData = await req.formData().catch(() => null);
  const file = formData?.get('file');
  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'File is required' }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: 'Only JPG, PNG, and PDF files are allowed' }, { status: 400 });
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: 'File size must be 2 MB or less' }, { status: 400 });
  }

  const blob = await put(`schools/${user.schoolId}/${Date.now()}-${file.name}`, file, {
    access: 'private',
  });

  return NextResponse.json({ pathname: blob.pathname, url: blob.url }, { status: 201 });
}
