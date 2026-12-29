import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { User } from '@/models/User';

export async function GET() {
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const users = await User.find({ schoolId: user.schoolId })
    .select('loginId email role staffType status mustChangePassword createdAt')
    .sort({ role: 1, loginId: 1 })
    .lean();

  return NextResponse.json({
    items: users.map((u) => ({
      id: u._id.toString(),
      loginId: u.loginId,
      email: u.email || '-',
      role: u.role,
      staffType: u.staffType || null,
      status: u.status,
    })),
  });
}
