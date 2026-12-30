import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { requireRole } from '@/lib/permissions';
import { User } from '@/models/User';
import { Student } from '@/models/Student';
import { Parent } from '@/models/Parent';
import { Employee } from '@/models/Employee';

const createUserSchema = z.object({
  loginId: z.string().min(3).max(40),
  email: z.string().email().optional().or(z.literal('')),
  role: z.enum(['admin', 'teacher', 'student', 'parent', 'staff']),
  staffType: z.enum(['accountant', 'librarian', 'receptionist', 'transport']).optional().nullable(),
  password: z.string().min(6).max(100),
});

export async function GET() {
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const users = await User.find({ schoolId: user.schoolId })
    .select('loginId email role staffType profileId status mustChangePassword createdAt')
    .sort({ role: 1, loginId: 1 })
    .lean();

  const studentIds = users.filter((u) => u.role === 'student' && u.profileId).map((u) => u.profileId);
  const parentIds = users.filter((u) => u.role === 'parent' && u.profileId).map((u) => u.profileId);
  const empIds = users
    .filter((u) => (u.role === 'teacher' || u.role === 'staff') && u.profileId)
    .map((u) => u.profileId);

  const [students, parents, employees] = await Promise.all([
    studentIds.length ? Student.find({ _id: { $in: studentIds } }).select('name').lean() : [],
    parentIds.length ? Parent.find({ _id: { $in: parentIds } }).select('name').lean() : [],
    empIds.length ? Employee.find({ _id: { $in: empIds } }).select('name').lean() : [],
  ]);

  const nameMap = new Map();
  for (const s of students) nameMap.set(String(s._id), s.name);
  for (const p of parents) nameMap.set(String(p._id), p.name);
  for (const e of employees) nameMap.set(String(e._id), e.name);

  return NextResponse.json({
    items: users.map((u) => ({
      id: u._id.toString(),
      loginId: u.loginId,
      name: (u.profileId && nameMap.get(String(u.profileId))) || (u.role === 'admin' ? 'Administrator' : '-'),
      email: u.email || '-',
      role: u.role,
      staffType: u.staffType || null,
      status: u.status,
    })),
  });
}

export async function POST(req) {
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => ({}));
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid user data' }, { status: 400 });
  }

  const { loginId, email, role, staffType, password } = parsed.data;
  const exists = await User.findOne({ loginId }).lean();
  if (exists) {
    return NextResponse.json({ error: 'Login ID already exists' }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const created = await User.create({
    schoolId: user.schoolId,
    loginId,
    email: email || undefined,
    role,
    staffType: role === 'staff' ? staffType || 'receptionist' : undefined,
    passwordHash,
    status: 'Active',
    mustChangePassword: true,
  });

  return NextResponse.json(
    {
      item: {
        id: created._id.toString(),
        loginId: created.loginId,
        name: created.role === 'admin' ? 'Administrator' : '-',
        email: created.email || '-',
        role: created.role,
        staffType: created.staffType || null,
        status: created.status,
      },
    },
    { status: 201 }
  );
}
