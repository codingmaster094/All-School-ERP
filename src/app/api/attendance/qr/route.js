import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/permissions';
import { Attendance } from '@/models/Attendance';
import { Enrollment } from '@/models/Enrollment';

const scanSchema = z.object({
  token: z.string().min(10),
  studentId: z.string().optional(),
});

function getSecret() {
  return process.env.JWT_SECRET || 'dev-qr-secret';
}

function signPayload(payloadObj) {
  const data = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  const parts = String(token).split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', getSecret()).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

export async function GET(req) {
  const { user, errorResponse } = await requireRole(['admin', 'teacher']);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const classId = searchParams.get('classId');
  if (!classId) {
    return NextResponse.json({ error: 'classId is required' }, { status: 400 });
  }

  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const exp = Date.now() + 2 * 60 * 1000; // 2 minutes expiry (anti-proxy)
  const token = signPayload({
    schoolId: String(user.schoolId),
    classId: String(classId),
    date,
    exp,
    nonce: crypto.randomBytes(6).toString('hex'),
  });

  return NextResponse.json({ token, expiresAt: new Date(exp).toISOString(), date, classId });
}

export async function POST(req) {
  const { user, errorResponse } = await requireRole(['student', 'teacher', 'admin']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => ({}));
  const parsed = scanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid QR payload' }, { status: 400 });
  }

  const payload = verifyToken(parsed.data.token);
  if (!payload) {
    return NextResponse.json({ error: 'Invalid or tampered QR code' }, { status: 400 });
  }
  if (Date.now() > Number(payload.exp || 0)) {
    return NextResponse.json({ error: 'QR code expired. Please scan a fresh code.' }, { status: 400 });
  }
  if (String(payload.schoolId) !== String(user.schoolId)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const targetStudentId =
    user.role === 'student' ? String(user.profileId) : parsed.data.studentId;
  if (!targetStudentId) {
    return NextResponse.json({ error: 'studentId is required' }, { status: 400 });
  }

  const enrolled = await Enrollment.findOne({
    schoolId: user.schoolId,
    studentId: targetStudentId,
    classId: payload.classId,
    status: 'Active',
  }).lean();

  if (!enrolled) {
    return NextResponse.json({ error: 'Student is not enrolled in this class' }, { status: 403 });
  }

  try {
    await Attendance.create({
      schoolId: user.schoolId,
      studentId: targetStudentId,
      classId: payload.classId,
      date: payload.date,
      status: 'Present',
      markedBy: user.userId,
      remarks: 'QR Scan',
    });
    return NextResponse.json({ ok: true, date: payload.date, status: 'Present' });
  } catch (err) {
    if (err?.code === 11000) {
      return NextResponse.json(
        { error: 'Attendance already marked for today (duplicate scan blocked)' },
        { status: 409 }
      );
    }
    throw err;
  }
}
