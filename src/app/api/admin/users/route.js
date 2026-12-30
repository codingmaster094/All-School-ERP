import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { User } from '@/models/User';
import { Student } from '@/models/Student';
import { Parent } from '@/models/Parent';
import { Employee } from '@/models/Employee';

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
