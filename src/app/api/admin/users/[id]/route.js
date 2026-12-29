import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { User } from '@/models/User';
import { adminUpdateUserSchema } from '@/validations/auth';

export async function PATCH(req, { params }) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  }

  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = adminUpdateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const update = {};
  if (parsed.data.loginId) update.loginId = parsed.data.loginId;
  if (parsed.data.status) update.status = parsed.data.status;
  if (parsed.data.password) {
    update.passwordHash = await bcrypt.hash(parsed.data.password, 10);
    update.mustChangePassword = false;
    update.failedLoginAttempts = 0;
    update.lockUntil = null;
  }

  const updated = await User.findOneAndUpdate(
    { _id: id, schoolId: user.schoolId },
    update,
    { new: true }
  )
    .select('loginId email role staffType status')
    .lean();

  if (!updated) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({
    id: updated._id.toString(),
    loginId: updated.loginId,
    email: updated.email || '-',
    role: updated.role,
    staffType: updated.staffType || null,
    status: updated.status,
  });
}
