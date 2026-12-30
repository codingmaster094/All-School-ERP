import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { Attendance } from '@/models/Attendance';
import { Marks } from '@/models/Marks';
import { Student } from '@/models/Student';

export async function GET() {
  const { user, errorResponse } = await requireRole(['admin', 'teacher']);
  if (errorResponse) return errorResponse;

  const schoolId = user.schoolId;

  const [attAgg, marksAgg] = await Promise.all([
    Attendance.aggregate([
      { $match: { schoolId } },
      {
        $group: {
          _id: '$studentId',
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
        },
      },
    ]),
    Marks.aggregate([
      { $match: { schoolId } },
      {
        $group: {
          _id: '$studentId',
          obtained: { $sum: { $cond: ['$isAbsent', 0, '$marksObtained'] } },
          max: { $sum: '$maxMarks' },
        },
      },
    ]),
  ]);

  const attMap = new Map();
  for (const a of attAgg) {
    const pct = a.total > 0 ? Math.round((a.present / a.total) * 100) : 100;
    attMap.set(String(a._id), pct);
  }

  const marksMap = new Map();
  for (const m of marksAgg) {
    const pct = m.max > 0 ? Math.round((m.obtained / m.max) * 100) : 100;
    marksMap.set(String(m._id), pct);
  }

  const candidateIds = new Set([...attMap.keys(), ...marksMap.keys()]);
  const flagged = [];

  for (const id of candidateIds) {
    const attPct = attMap.has(id) ? attMap.get(id) : null;
    const marksPct = marksMap.has(id) ? marksMap.get(id) : null;
    const reasons = [];

    if (attPct !== null && attPct < 75) {
      reasons.push(`Low attendance (${attPct}%)`);
    }
    if (marksPct !== null && marksPct < 40) {
      reasons.push(`Low marks (${marksPct}%)`);
    }

    if (reasons.length > 0) {
      flagged.push({ id, attPct, marksPct, reasons });
    }
  }

  const students = flagged.length
    ? await Student.find({
        _id: { $in: flagged.map((f) => f.id) },
        schoolId,
        status: 'Active',
      })
        .select('name studentId')
        .lean()
    : [];

  const studentMap = new Map(students.map((s) => [String(s._id), s]));
  const items = flagged
    .map((f) => {
      const s = studentMap.get(f.id);
      if (!s) return null;
      return {
        studentId: f.id,
        studentCode: s.studentId,
        name: s.name,
        attendancePct: f.attPct,
        marksPct: f.marksPct,
        reasons: f.reasons,
      };
    })
    .filter(Boolean);

  return NextResponse.json({ items });
}
