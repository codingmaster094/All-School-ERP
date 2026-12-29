import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { Enrollment } from '@/models/Enrollment';
import { AuditLog } from '@/models/AuditLog';

const promotionSchema = z.object({
  fromAcademicYearId: z.string().min(1),
  toAcademicYearId: z.string().min(1),
  fromClassId: z.string().min(1),
  toClassId: z.string().min(1),
  toSection: z.string().trim().min(1),
  previewOnly: z.boolean().optional().default(true),
});

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = promotionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const { fromAcademicYearId, toAcademicYearId, fromClassId, toClassId, toSection, previewOnly } = parsed.data;
  const enrollments = await Enrollment.find({
    schoolId: user.schoolId,
    academicYearId: fromAcademicYearId,
    classId: fromClassId,
    status: 'Active',
  })
    .populate('studentId', 'name studentCode')
    .lean();

  if (previewOnly) {
    return NextResponse.json({ count: enrollments.length, students: enrollments });
  }

  let promoted = 0;
  for (const enr of enrollments) {
    const exists = await Enrollment.findOne({
      schoolId: user.schoolId,
      studentId: enr.studentId._id,
      academicYearId: toAcademicYearId,
    }).lean();
    if (exists) continue;

    await Enrollment.create({
      schoolId: user.schoolId,
      studentId: enr.studentId._id,
      academicYearId: toAcademicYearId,
      classId: toClassId,
      section: toSection,
      rollNo: enr.rollNo,
      status: 'Active',
    });
    promoted++;
  }

  await AuditLog.create({
    schoolId: user.schoolId,
    actorId: user._id,
    action: 'PROMOTE_STUDENTS',
    entity: 'Enrollment',
    details: { fromAcademicYearId, toAcademicYearId, fromClassId, toClassId, promoted },
  });

  return NextResponse.json({ promoted });
}
