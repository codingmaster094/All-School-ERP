import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import { School } from '@/models/School';
import { User } from '@/models/User';
import { registerSchema } from '@/validations/auth';
import {
  SESSION_COOKIE,
  getSessionCookieOptions,
  signSessionToken,
  verifyOrigin,
} from '@/lib/auth';

export async function POST(req) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const { loginId, email, password, role, staffType } = parsed.data;

  if (!['student', 'parent'].includes(role)) {
    return NextResponse.json(
      { error: 'Public registration is restricted to student and parent accounts' },
      { status: 403 }
    );
  }

  await connectDB();
  let school = await School.findOne({ status: 'Active' }).lean();
  if (!school) {
    school = await School.create({ code: 'VIDYA-001', name: 'VidyaERP Public School', status: 'Active' });
  }

  const existing = await User.findOne({ schoolId: school._id, loginId }).lean();
  if (existing) {
    return NextResponse.json({ error: 'Login ID already exists' }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const created = await User.create({
    schoolId: school._id,
    loginId,
    email: email || undefined,
    passwordHash,
    role,
    staffType: role === 'staff' ? staffType || 'accountant' : null,
    mustChangePassword: false,
    status: 'Active',
  });

  const token = await signSessionToken({
    userId: created._id.toString(),
    role: created.role,
    schoolId: school._id.toString(),
    profileId: null,
    staffType: created.staffType || null,
  });

  const res = NextResponse.json(
    { role: created.role, staffType: created.staffType || null },
    { status: 201 }
  );
  res.cookies.set(SESSION_COOKIE, token, getSessionCookieOptions());
  return res;
}
