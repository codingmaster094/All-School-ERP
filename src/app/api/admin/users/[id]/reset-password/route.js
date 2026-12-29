import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { User } from '@/models/User';
import { AuditLog } from '@/models/AuditLog';

export async function POST(req, { params }) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const temporaryPassword = `Tmp@${Math.floor(100000 + Math.random() * 900000)}`;
  const passwordHash = await bcrypt.hash(temporaryPassword, 10);

  const updated = await User.findOneAndUpdate(
    { _id: id, schoolId: user.schoolId },
    { passwordHash, mustChangePassword: true, failedLoginAttempts: 0, lockUntil: null },
    { new: true }
  ).lean();

  if (!updated) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  await AuditLog.create({
    schoolId: user.schoolId,
    actorId: user._id,
    action: 'RESET_USER_PASSWORD',
    entity: 'User',
    entityId: id,
    details: { loginId: updated.loginId },
  });

  return NextResponse.json({ loginId: updated.loginId, temporaryPassword });
}
