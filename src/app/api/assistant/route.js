import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/permissions';
import { Student } from '@/models/Student';
import { Attendance } from '@/models/Attendance';
import { FeeInvoice } from '@/models/FeeInvoice';
import { Notice } from '@/models/Notice';
import { Parent } from '@/models/Parent';

const querySchema = z.object({
  question: z.string().min(1).max(500),
});

export async function POST(req) {
  const { user, errorResponse } = await requireRole(['admin', 'teacher', 'student', 'parent', 'staff']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => ({}));
  const parsed = querySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please enter a valid question.' }, { status: 400 });
  }

  const q = parsed.data.question.toLowerCase();
  const schoolId = user.schoolId;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

  // Strictly read-only, permission-scoped responses
  if (q.includes('notice') || q.includes('announcement')) {
    const filter = { schoolId, status: 'Active' };
    if (user.role !== 'admin') filter.audienceRoles = user.role;
    const notices = await Notice.find(filter).sort({ publishDate: -1 }).limit(3).select('title publishDate').lean();
    if (!notices.length) {
      return NextResponse.json({ answer: 'There are no active notices for your role right now.', readOnly: true });
    }
    const list = notices.map((n) => `• ${n.title} (${n.publishDate})`).join('\n');
    return NextResponse.json({ answer: `Latest notices:\n${list}`, readOnly: true });
  }

  if (q.includes('fee') || q.includes('due') || q.includes('payment')) {
    if (user.role === 'teacher') {
      return NextResponse.json({ answer: 'Fee records are not accessible for teacher accounts.', readOnly: true });
    }
    const match = { schoolId, status: 'Pending' };
    if (user.role === 'student') {
      match.studentId = user.profileId;
    } else if (user.role === 'parent') {
      const parent = await Parent.findOne({ _id: user.profileId, schoolId }).select('studentIds').lean();
      match.studentId = { $in: parent?.studentIds || [] };
    }
    const agg = await FeeInvoice.aggregate([
      { $match: match },
      { $group: { _id: null, total: { $sum: '$amountPaise' }, count: { $sum: 1 } } },
    ]);
    const inr = ((agg[0]?.total || 0) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 });
    return NextResponse.json({
      answer: `Pending fee dues: INR ${inr} across ${agg[0]?.count || 0} invoice(s).`,
      readOnly: true,
    });
  }

  if (q.includes('attendance') || q.includes('present') || q.includes('absent')) {
    if (user.role === 'student') {
      const present = await Attendance.countDocuments({ schoolId, studentId: user.profileId, status: 'Present' });
      return NextResponse.json({ answer: `Your total recorded Present days: ${present}.`, readOnly: true });
    }
    if (user.role === 'parent') {
      const parent = await Parent.findOne({ _id: user.profileId, schoolId }).select('studentIds').lean();
      const present = await Attendance.countDocuments({
        schoolId,
        studentId: { $in: parent?.studentIds || [] },
        status: 'Present',
      });
      return NextResponse.json({ answer: `Your linked child(ren) total Present days: ${present}.`, readOnly: true });
    }
    const todayPresent = await Attendance.countDocuments({ schoolId, date: today, status: 'Present' });
    return NextResponse.json({ answer: `Today (${today}) students marked Present: ${todayPresent}.`, readOnly: true });
  }

  if (user.role === 'admin' && (q.includes('student') || q.includes('strength') || q.includes('total'))) {
    const totalStudents = await Student.countDocuments({ schoolId, status: 'Active' });
    return NextResponse.json({ answer: `Total active students in your school: ${totalStudents}.`, readOnly: true });
  }

  return NextResponse.json({
    answer: `I am your read-only VidyaERP Assistant (Role: ${user.role}). You can ask about notices, attendance, or fees within your permitted access.`,
    readOnly: true,
  });
}
