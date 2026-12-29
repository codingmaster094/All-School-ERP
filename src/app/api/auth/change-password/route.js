import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { requireRole } from '@/lib/permissions';
import { User } from '@/models/User';
import { changePasswordSchema } from '@/validations/auth';
import { verifyOrigin } from '@/lib/auth';

export async function POST(req) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  }

  const { user, errorResponse } = await requireRole();
  if (errorResponse) return errorResponse;

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const isMatch = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!isMatch) {
    return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 });
  }

  const newHash = await bcrypt.hash(parsed.data.newPassword, 10);
  await User.updateOne(
    { _id: user._id },
    { passwordHash: newHash, mustChangePassword: false }
  );

  return NextResponse.json({ ok: true });
}
