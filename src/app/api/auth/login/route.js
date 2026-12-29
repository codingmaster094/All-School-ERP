import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';
import { loginSchema } from '@/validations/auth';
import {
  SESSION_COOKIE,
  getSessionCookieOptions,
  signSessionToken,
  verifyOrigin,
} from '@/lib/auth';

const GENERIC_ERROR = 'Invalid login ID or password';
const LOCK_MINUTES = 15;
const MAX_ATTEMPTS = 5;

export async function POST(req) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const { loginId, password } = parsed.data;

  await connectDB();
  const user = await User.findOne({
    $or: [{ loginId }, { email: loginId.toLowerCase() }],
  });

  if (!user) {
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 401 });
  }

  if (user.status !== 'Active') {
    return NextResponse.json({ error: 'Account is inactive or blocked' }, { status: 403 });
  }

  if (user.lockUntil && user.lockUntil > new Date()) {
    return NextResponse.json(
      { error: `Account locked. Try again after ${LOCK_MINUTES} minutes.` },
      { status: 429 }
    );
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    const attempts = (user.failedLoginAttempts || 0) + 1;
    if (attempts >= MAX_ATTEMPTS) {
      user.failedLoginAttempts = 0;
      user.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
    } else {
      user.failedLoginAttempts = attempts;
    }
    await user.save();
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 401 });
  }

  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  await user.save();

  const token = await signSessionToken({
    userId: user._id.toString(),
    role: user.role,
    schoolId: user.schoolId.toString(),
    profileId: user.profileId ? user.profileId.toString() : null,
    staffType: user.staffType || null,
  });

  const res = NextResponse.json({
    role: user.role,
    staffType: user.staffType || null,
    mustChangePassword: Boolean(user.mustChangePassword),
  });
  res.cookies.set(SESSION_COOKIE, token, getSessionCookieOptions());
  return res;
}
