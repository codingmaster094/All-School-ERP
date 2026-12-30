import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { User } from '@/models/User';

const ALLOWED_TYPES = ['image/jpeg', 'image/png'];
const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin', 'teacher', 'student', 'parent', 'staff']);
  if (errorResponse) return errorResponse;

  const formData = await req.formData().catch(() => null);
  const file = formData?.get('file');
  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'Image file is required' }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: 'Only JPG and PNG images are allowed' }, { status: 400 });
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: 'Image size must be 2 MB or less' }, { status: 400 });
  }

  const blob = await put(`schools/${user.schoolId}/avatars/${user._id}-${Date.now()}-${file.name}`, file, {
    access: 'private',
  });

  const avatarUrl = `/api/files/serve?pathname=${encodeURIComponent(blob.pathname)}`;
  await User.updateOne({ _id: user._id }, { avatarUrl });

  return NextResponse.json({ avatarUrl }, { status: 201 });
}
