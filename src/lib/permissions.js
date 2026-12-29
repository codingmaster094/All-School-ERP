import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';

export async function requireRole(allowedRoles = []) {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);

  if (!session?.userId) {
    return {
      errorResponse: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  await connectDB();
  const user = await User.findById(session.userId).lean();

  if (!user || user.status !== 'Active') {
    return {
      errorResponse: NextResponse.json({ error: 'Account is inactive or blocked' }, { status: 403 }),
    };
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return {
      errorResponse: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    };
  }

  return { user, session };
}
